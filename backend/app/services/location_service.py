"""
KishanMitra Authoritative All-India Location Service (LGD Master).

Single source of truth backed by Government of India Local Government Directory (LGD):
- 28 States + 8 Union Territories (36 Entities) from data/raw/india_admin/lgd_state_master.csv
- 790 Official Districts from data/raw/india_admin/full_lgd_district_master_790.csv
- Priority Agricultural District coordinates & agro-climatic zones from data/raw/india_admin/lgd_district_master.csv
- Optional sub-district / block master (data/raw/india_admin/lgd_block_master.csv) when present.
"""

from __future__ import annotations

import csv
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from fastapi import HTTPException, status

BASE_DIR = Path(__file__).resolve().parents[3]
INDIA_ADMIN_DIR = BASE_DIR / "data" / "raw" / "india_admin"
STATE_MASTER_CSV = INDIA_ADMIN_DIR / "lgd_state_master.csv"
DISTRICT_MASTER_790_CSV = INDIA_ADMIN_DIR / "full_lgd_district_master_790.csv"
DISTRICT_COORDS_CSV = INDIA_ADMIN_DIR / "lgd_district_master.csv"
BLOCK_MASTER_CSV = INDIA_ADMIN_DIR / "lgd_block_master.csv"

# Official Hindi names for all 28 Indian States and 8 Union Territories (36 total)
STATE_HINDI_NAMES: Dict[str, str] = {
    "1": "जम्मू और कश्मीर",
    "2": "हिमाचल प्रदेश",
    "3": "पंजाब",
    "4": "चंडीगढ़",
    "5": "उत्तराखंड",
    "6": "हरियाणा",
    "7": "दिल्ली",
    "8": "राजस्थान",
    "9": "उत्तर प्रदेश",
    "10": "बिहार",
    "11": "सिक्किम",
    "12": "अरुणाचल प्रदेश",
    "13": "नागालैंड",
    "14": "मणिपुर",
    "15": "मिजोरम",
    "16": "त्रिपुरा",
    "17": "मेघालय",
    "18": "असम",
    "19": "पश्चिम बंगाल",
    "20": "झारखंड",
    "21": "ओडिशा",
    "22": "छत्तीसगढ़",
    "23": "मध्य प्रदेश",
    "24": "गुजरात",
    "26": "दादरा और नगर हवेली तथा दमन और दीव",
    "27": "महाराष्ट्र",
    "28": "आंध्र प्रदेश",
    "29": "कर्नाटक",
    "30": "गोवा",
    "31": "लक्षद्वीप",
    "32": "केरल",
    "33": "तमिलनाडु",
    "34": "पुडुचेरी",
    "35": "अंडमान और निकोबार द्वीप समूह",
    "36": "तेलंगाना",
    "37": "लद्दाख",
}

# Verified common aliases -> canonical LGD state_code
STATE_ALIASES: Dict[str, str] = {
    "nct of delhi": "7",
    "new delhi": "7",
    "orissa": "21",
    "pondicherry": "34",
    "uttaranchal": "5",
    "jammu & kashmir": "1",
    "j&k": "1",
    "andaman & nicobar islands": "35",
    "andaman & nicobar": "35",
    "andaman and nicobar": "35",
    "dadra & nagar haveli and daman & diu": "26",
    "dadra and nagar haveli": "26",
    "daman and diu": "26",
    "dnhdd": "26",
}


def _normalize_key(value: Optional[str]) -> str:
    """Normalizes administrative names for resilient case/whitespace/& matching."""
    if not value:
        return ""
    text = value.strip().lower()
    text = text.replace("&", " and ")
    text = re.sub(r"[\.\-_,/]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


class LocationService:
    """Authoritative India LGD State -> District -> Block lookup and validator."""

    def __init__(self) -> None:
        self._states_by_code: Dict[str, Dict[str, Any]] = {}
        self._state_code_by_norm: Dict[str, str] = {}
        self._districts_by_state_code: Dict[str, List[Dict[str, Any]]] = {}
        self._districts_by_code: Dict[str, Dict[str, Any]] = {}
        self._district_lookup_by_state: Dict[str, Dict[str, Dict[str, Any]]] = {}
        self._blocks_by_district_code: Dict[str, List[Dict[str, Any]]] = {}
        self._loaded = False
        self._load_data()

    def _load_data(self) -> None:
        if self._loaded:
            return

        # 1. Load 36 States & UTs
        with open(STATE_MASTER_CSV, "r", encoding="utf-8") as fh:
            for row in csv.DictReader(fh):
                code = str(row["state_lgd_code"]).strip()
                name = row["state_name"].strip()
                state_obj = {
                    "state_code": code,
                    "iso_code": f"IN-{code}",
                    "name": name,
                    "name_hi": STATE_HINDI_NAMES.get(code, ""),
                    "entity_type": row.get("entity_type", "State").strip(),
                    "zone": row.get("zone", "").strip(),
                    "capital": row.get("capital", "").strip(),
                    "latitude": float(row["latitude"]) if row.get("latitude") else 20.5937,
                    "longitude": float(row["longitude"]) if row.get("longitude") else 78.9629,
                    "total_districts": int(row["total_districts"]) if row.get("total_districts") else 0,
                }
                self._states_by_code[code] = state_obj
                self._state_code_by_norm[_normalize_key(name)] = code
                if state_obj["name_hi"]:
                    self._state_code_by_norm[_normalize_key(state_obj["name_hi"])] = code
                self._districts_by_state_code[code] = []
                self._district_lookup_by_state[code] = {}

        for alias, code in STATE_ALIASES.items():
            if code in self._states_by_code:
                self._state_code_by_norm[_normalize_key(alias)] = code

        # 2. Load priority agricultural district coordinates (163 districts)
        coords_by_state_and_dist: Dict[Tuple[str, str], Dict[str, Any]] = {}
        if DISTRICT_COORDS_CSV.exists():
            with open(DISTRICT_COORDS_CSV, "r", encoding="utf-8") as fh:
                for row in csv.DictReader(fh):
                    st_code = str(row["state_lgd_code"]).strip()
                    d_norm = _normalize_key(row["district_name"])
                    coords_by_state_and_dist[(st_code, d_norm)] = {
                        "latitude": float(row["latitude"]) if row.get("latitude") else None,
                        "longitude": float(row["longitude"]) if row.get("longitude") else None,
                        "agro_climatic_zone": row.get("agro_climatic_zone", "").strip(),
                        "major_crops": [c.strip() for c in row.get("major_crops", "").split(",") if c.strip()],
                    }

        # 3. Load all 790 official LGD districts
        with open(DISTRICT_MASTER_790_CSV, "r", encoding="utf-8") as fh:
            for row in csv.DictReader(fh):
                st_code = str(row["state_lgd_code"]).strip()
                if st_code not in self._states_by_code:
                    continue
                state_obj = self._states_by_code[st_code]
                d_code = str(row["district_lgd_code"]).strip()
                d_name = row["district_name"].strip()
                d_norm = _normalize_key(d_name)
                geo = coords_by_state_and_dist.get((st_code, d_norm), {})

                dist_obj = {
                    "district_code": d_code,
                    "name": d_name,
                    "state_code": st_code,
                    "state_name": state_obj["name"],
                    "latitude": geo.get("latitude") if geo.get("latitude") is not None else state_obj["latitude"],
                    "longitude": geo.get("longitude") if geo.get("longitude") is not None else state_obj["longitude"],
                    "coord_source": "district_centroid" if geo.get("latitude") is not None else "state_centroid",
                    "agro_climatic_zone": geo.get("agro_climatic_zone") or f"{state_obj['zone']} India Zone",
                    "major_crops": geo.get("major_crops", []),
                    "is_priority_agricultural_district": str(row.get("is_priority_agricultural_district", "")).lower() == "true",
                }
                self._districts_by_state_code[st_code].append(dist_obj)
                self._districts_by_code[d_code] = dist_obj
                self._district_lookup_by_state[st_code][d_norm] = dist_obj

        # Sort districts alphabetically within each state and sync actual district counts
        for st_code, d_list in self._districts_by_state_code.items():
            d_list.sort(key=lambda d: d["name"].lower())
            self._states_by_code[st_code]["total_districts"] = len(d_list)

        # 4. Load optional verified LGD block/tehsil master if present
        if BLOCK_MASTER_CSV.exists():
            with open(BLOCK_MASTER_CSV, "r", encoding="utf-8") as fh:
                for row in csv.DictReader(fh):
                    d_code = str(row.get("district_lgd_code", "")).strip()
                    b_name = row.get("block_name", "").strip()
                    b_code = str(row.get("block_lgd_code", "")).strip()
                    if d_code and b_name:
                        self._blocks_by_district_code.setdefault(d_code, []).append({
                            "block_code": b_code or f"{d_code}-{_normalize_key(b_name)}",
                            "name": b_name,
                            "name_hi": row.get("block_name_hi", "").strip(),
                            "district_code": d_code,
                        })
            for b_list in self._blocks_by_district_code.values():
                b_list.sort(key=lambda b: b["name"].lower())

        self._loaded = True

    def list_states(self, query: Optional[str] = None) -> List[Dict[str, Any]]:
        """Returns all 36 Indian States & Union Territories, optionally filtered by query."""
        states = sorted(self._states_by_code.values(), key=lambda s: s["name"].lower())
        if query and query.strip():
            q = query.strip().lower()
            states = [
                s for s in states
                if q in s["name"].lower()
                or (s["name_hi"] and q in s["name_hi"].lower())
                or q == s["state_code"].lower()
            ]
        return states

    def get_state(self, state: Optional[str] = None, state_code: Optional[str] = None) -> Optional[Dict[str, Any]]:
        """Resolves a State/UT by LGD code or name (case/alias tolerant)."""
        if state_code is not None and str(state_code).strip():
            code_clean = str(state_code).strip().upper().replace("IN-", "")
            if code_clean in self._states_by_code:
                return self._states_by_code[code_clean]
            return None

        if state is not None and str(state).strip():
            norm = _normalize_key(state)
            code = self._state_code_by_norm.get(norm)
            if code:
                return self._states_by_code[code]
        return None

    def list_districts(
        self,
        state_code: Optional[str] = None,
        state: Optional[str] = None,
        query: Optional[str] = None,
    ) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
        """Returns (state_obj, districts_list) for a valid State/UT."""
        st_obj = self.get_state(state=state, state_code=state_code)
        if not st_obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected State or Union Territory was not found in the official India LGD master.",
            )
        districts = self._districts_by_state_code.get(st_obj["state_code"], [])
        if query and query.strip():
            q = query.strip().lower()
            districts = [d for d in districts if q in d["name"].lower() or q == d["district_code"].lower()]
        return st_obj, districts

    def list_blocks(
        self,
        district_code: Optional[str] = None,
        state_code: Optional[str] = None,
        state: Optional[str] = None,
        district: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Returns verified blocks/tehsils for a district when available in the dataset."""
        dist_obj: Optional[Dict[str, Any]] = None
        if district_code and str(district_code).strip() in self._districts_by_code:
            dist_obj = self._districts_by_code[str(district_code).strip()]
        elif (state_code or state) and district:
            st_obj = self.get_state(state=state, state_code=state_code)
            if st_obj:
                dist_obj = self._district_lookup_by_state[st_obj["state_code"]].get(_normalize_key(district))

        if not dist_obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected District was not found in the official India LGD master.",
            )

        blocks = self._blocks_by_district_code.get(dist_obj["district_code"], [])
        return {
            "state_code": dist_obj["state_code"],
            "state": dist_obj["state_name"],
            "district_code": dist_obj["district_code"],
            "district": dist_obj["name"],
            "blocks": blocks,
            "supports_block_dropdown": len(blocks) > 0,
            "note": (
                None
                if blocks
                else "Sub-district/block master list is not bundled for this district; enter your Block/Tehsil name directly."
            ),
        }

    def validate_location(
        self,
        state: Optional[str] = None,
        state_code: Optional[str] = None,
        district: Optional[str] = None,
        district_code: Optional[str] = None,
        block: Optional[str] = None,
        village: Optional[str] = None,
        require_state_district: bool = True,
    ) -> Dict[str, Any]:
        """
        Strictly validates State and District against the official LGD 36 States/UTs & 790 Districts master.
        Rejects unknown states, unknown districts, and mismatched state-district combinations.
        """
        has_state_input = bool((state and state.strip()) or (state_code and str(state_code).strip()))
        has_district_input = bool((district and district.strip()) or (district_code and str(district_code).strip()))

        if not has_state_input:
            if require_state_district or has_district_input:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail="State / Union Territory is required. Please select a valid Indian State or Union Territory.",
                )
            return {
                "state": None,
                "state_code": None,
                "district": None,
                "district_code": None,
                "block": block.strip() if block and block.strip() else None,
                "village": village.strip() if village and village.strip() else None,
                "country": "India",
                "latitude": None,
                "longitude": None,
                "location_complete": False,
            }

        # Resolve state
        st_by_code = self.get_state(state_code=state_code) if (state_code and str(state_code).strip()) else None
        st_by_name = self.get_state(state=state) if (state and state.strip()) else None

        if state_code and str(state_code).strip() and not st_by_code:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"Invalid state_code '{state_code}'. Must be a valid Indian State or Union Territory LGD code.",
            )
        if state and state.strip() and not st_by_name:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"Invalid state '{state}'. Please select one of the 28 Indian States or 8 Union Territories.",
            )
        if st_by_code and st_by_name and st_by_code["state_code"] != st_by_name["state_code"]:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"State '{state}' does not match state_code '{state_code}'.",
            )

        resolved_state = st_by_code or st_by_name
        assert resolved_state is not None
        st_code = resolved_state["state_code"]

        if not has_district_input:
            if require_state_district:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail=f"District is required for {resolved_state['name']}. Please select a valid district.",
                )
            return {
                "state": resolved_state["name"],
                "state_code": st_code,
                "district": None,
                "district_code": None,
                "block": block.strip() if block and block.strip() else None,
                "village": village.strip() if village and village.strip() else None,
                "country": "India",
                "latitude": resolved_state["latitude"],
                "longitude": resolved_state["longitude"],
                "location_complete": False,
            }

        # Resolve district strictly within resolved_state
        d_by_code = None
        if district_code and str(district_code).strip():
            d_candidate = self._districts_by_code.get(str(district_code).strip())
            if not d_candidate:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail=f"Invalid district_code '{district_code}'.",
                )
            if d_candidate["state_code"] != st_code:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail=(
                        f"District '{d_candidate['name']}' belongs to '{d_candidate['state_name']}', "
                        f"not '{resolved_state['name']}'. Please select a district within {resolved_state['name']}."
                    ),
                )
            d_by_code = d_candidate

        d_by_name = None
        if district and district.strip():
            d_norm = _normalize_key(district)
            d_by_name = self._district_lookup_by_state[st_code].get(d_norm)
            if not d_by_name:
                # Check if the district exists in another state to give an extra-helpful message
                other_state = None
                for other_code, d_map in self._district_lookup_by_state.items():
                    if other_code != st_code and d_norm in d_map:
                        other_state = self._states_by_code[other_code]["name"]
                        break
                if other_state:
                    raise HTTPException(
                        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                        detail=(
                            f"District '{district}' belongs to '{other_state}', not '{resolved_state['name']}'. "
                            f"Please select a valid district in {resolved_state['name']}."
                        ),
                    )
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail=f"District '{district}' is not a valid district in '{resolved_state['name']}'.",
                )

        if d_by_code and d_by_name and d_by_code["district_code"] != d_by_name["district_code"]:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"District '{district}' does not match district_code '{district_code}'.",
            )

        resolved_dist = d_by_code or d_by_name
        assert resolved_dist is not None

        clean_block = block.strip() if block and block.strip() else None
        clean_village = village.strip() if village and village.strip() else None

        # If a verified block list exists for this district, validate block if provided
        verified_blocks = self._blocks_by_district_code.get(resolved_dist["district_code"], [])
        if clean_block and verified_blocks:
            b_norm = _normalize_key(clean_block)
            matched_block = next((b for b in verified_blocks if _normalize_key(b["name"]) == b_norm), None)
            if matched_block:
                clean_block = matched_block["name"]

        return {
            "state": resolved_state["name"],
            "state_code": st_code,
            "district": resolved_dist["name"],
            "district_code": resolved_dist["district_code"],
            "block": clean_block,
            "village": clean_village,
            "country": "India",
            "latitude": resolved_dist["latitude"],
            "longitude": resolved_dist["longitude"],
            "location_complete": True,
        }

    def resolve_user_location(self, user_doc: Dict[str, Any]) -> Dict[str, Any]:
        """
        Non-throwing location resolver for existing user records (e.g. /auth/me, /auth/login).
        Never invents or assigns a random state when a user has no saved state.
        """
        raw_state = user_doc.get("state")
        raw_state_code = user_doc.get("state_code")
        raw_district = user_doc.get("district")
        raw_district_code = user_doc.get("district_code")
        raw_block = user_doc.get("block")
        raw_village = user_doc.get("village")
        country = user_doc.get("country") or "India"

        st_obj = self.get_state(state=raw_state, state_code=raw_state_code)
        if not st_obj:
            return {
                "state": raw_state.strip() if isinstance(raw_state, str) and raw_state.strip() else None,
                "state_code": None,
                "district": raw_district.strip() if isinstance(raw_district, str) and raw_district.strip() else None,
                "district_code": None,
                "block": raw_block.strip() if isinstance(raw_block, str) and raw_block.strip() else None,
                "village": raw_village.strip() if isinstance(raw_village, str) and raw_village.strip() else None,
                "country": country,
                "latitude": user_doc.get("latitude"),
                "longitude": user_doc.get("longitude"),
                "location_complete": False,
            }

        st_code = st_obj["state_code"]
        dist_obj = None
        if raw_district_code and str(raw_district_code).strip() in self._districts_by_code:
            cand = self._districts_by_code[str(raw_district_code).strip()]
            if cand["state_code"] == st_code:
                dist_obj = cand
        if not dist_obj and raw_district and isinstance(raw_district, str) and raw_district.strip():
            dist_obj = self._district_lookup_by_state[st_code].get(_normalize_key(raw_district))

        return {
            "state": st_obj["name"],
            "state_code": st_code,
            "district": dist_obj["name"] if dist_obj else (raw_district.strip() if isinstance(raw_district, str) and raw_district.strip() else None),
            "district_code": dist_obj["district_code"] if dist_obj else None,
            "block": raw_block.strip() if isinstance(raw_block, str) and raw_block.strip() else None,
            "village": raw_village.strip() if isinstance(raw_village, str) and raw_village.strip() else None,
            "country": country,
            "latitude": dist_obj["latitude"] if dist_obj else st_obj["latitude"],
            "longitude": dist_obj["longitude"] if dist_obj else st_obj["longitude"],
            "location_complete": bool(st_obj and (dist_obj or (raw_district and str(raw_district).strip()))),
        }


location_service = LocationService()
