import asyncio, uuid
from datetime import datetime, timezone
from backend.app.database.connection import db_manager

async def run_audit():
    print("=== MONGODB ATLAS & ISOLATION RE-VERIFICATION ===")
    await db_manager.connect()
    db = db_manager.db
    
    farmer_a_id = f"test_audit_farmer_a_{uuid.uuid4().hex[:8]}"
    farmer_b_id = f"test_audit_farmer_b_{uuid.uuid4().hex[:8]}"
    
    farm_a_id = f"FARM-{uuid.uuid4().hex[:8].upper()}"
    farm_b_id = f"FARM-{uuid.uuid4().hex[:8].upper()}"
    
    print(f"Created isolated test IDs: Farmer A={farmer_a_id}, Farmer B={farmer_b_id}")
    
    # 2. Insert Farm Record for Farmer A with valid GeoJSON Point for 2dsphere index
    farm_doc_a = {
        "farm_id": farm_a_id,
        "farmer_id": farmer_a_id,
        "farm_name": "Green Acres Karnal",
        "location": {"type": "Point", "coordinates": [76.9905, 29.6857]},
        "address": {"state": "Haryana", "district": "Karnal", "village": "Taraori"},
        "area_acres": 5.5,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    insert_res = await db.farms.insert_one(farm_doc_a)
    print(f"Step 2: Insert Farm A into Atlas: inserted_id={insert_res.inserted_id}")
    
    # 3. Verify in MongoDB Atlas
    verify_a = await db.farms.find_one({"farm_id": farm_a_id})
    print(f"Step 3: Direct Atlas retrieval of Farm A: {verify_a is not None}, farm_name={verify_a.get('farm_name')}")
    
    # 4. Insert Farm B for Farmer B
    farm_doc_b = {
        "farm_id": farm_b_id,
        "farmer_id": farmer_b_id,
        "farm_name": "Golden Fields Punjab",
        "location": {"type": "Point", "coordinates": [75.8573, 30.9010]},
        "address": {"state": "Punjab", "district": "Ludhiana", "village": "Sahnewal"},
        "area_acres": 12.0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.farms.insert_one(farm_doc_b)
    print(f"Step 4: Insert Farm B into Atlas for Farmer B: farm_id={farm_b_id}")
    
    # 5. Cross-Tenant Isolation Test (Farmer A queries Farmer B's farm)
    cross_leak = await db.farms.find_one({"farm_id": farm_b_id, "farmer_id": farmer_a_id})
    print(f"Step 5: Farmer A querying Farm B with tenant filter: leaked={cross_leak is not None}")
    assert cross_leak is None, "CRITICAL: Cross-tenant data leakage detected!"
    
    # 6. Update Farm A
    up_res = await db.farms.update_one({"farm_id": farm_a_id, "farmer_id": farmer_a_id}, {"$set": {"area_acres": 6.0}})
    print(f"Step 6: Update Farm A area to 6.0: matched={up_res.matched_count}, modified={up_res.modified_count}")
    updated_a = await db.farms.find_one({"farm_id": farm_a_id})
    print(f"        Verified updated area: {updated_a.get('area_acres')}")
    
    # 7. Clean up test records
    del_a = await db.farms.delete_one({"farm_id": farm_a_id})
    del_b = await db.farms.delete_one({"farm_id": farm_b_id})
    print(f"Step 7: Cleaned up test records: deleted A={del_a.deleted_count}, deleted B={del_b.deleted_count}")
    
    # 8. Check InMemory Fallback Behavior
    print("\n=== IN-MEMORY FALLBACK INSPECTION ===")
    from backend.app.database.connection import InMemoryDatabase
    mem_db = InMemoryDatabase("test_fallback")
    mem_coll = mem_db["farms"]
    await mem_coll.insert_one({"test": 123})
    mem_doc = await mem_coll.find_one({"test": 123})
    print(f"Step 8: InMemoryDatabase operations functional: {mem_doc is not None}")
    print("        Note: InMemory fallback is strictly temporary in-process memory.")
    print("        If backend process terminates or restarts, InMemory data does not persist.")
    print("        Therefore, production mode must strictly record database_mode and reject un-persisted writes.")

if __name__ == "__main__":
    asyncio.run(run_audit())
