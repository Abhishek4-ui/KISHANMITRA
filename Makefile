.PHONY: help install dev-backend dev-frontend test bootstrap clean docker-up docker-down

help:
	@echo "======================================================================"
	@echo "KISHANMITRA - AI-Powered Agriculture Intelligence Platform"
	@echo "======================================================================"
	@echo "make install       - Install Python and Node dependencies"
	@echo "make dev-backend   - Run FastAPI backend development server"
	@echo "make dev-frontend  - Run Vite React frontend development server"
	@echo "make bootstrap     - Seed database & bootstrap admin credentials"
	@echo "make test          - Run backend & AI engine unit test suite"
	@echo "make docker-up     - Launch full stack via Docker Compose"
	@echo "make docker-down   - Shut down Docker containers"
	@echo "make clean         - Clean temporary build and cache files"

install:
	python3 -m venv .venv || true
	. .venv/bin/activate && pip install -r backend/requirements.txt
	cd frontend && npm install

bootstrap:
	. .venv/bin/activate && python3 -m backend.app.core.bootstrap

dev-backend:
	. .venv/bin/activate && uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload

dev-frontend:
	cd frontend && npm run dev

test:
	. .venv/bin/activate && pytest tests/ -v

docker-up:
	docker-compose up -d --build

docker-down:
	docker-compose down

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	rm -rf .pytest_cache
	rm -rf frontend/dist frontend/.vite
