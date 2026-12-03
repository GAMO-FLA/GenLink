# GenLink — common developer commands.
# Run `make` or `make help` to list them.
#
# Firebase project: qiesto (see .firebaserc). Override with: make deploy PROJECT=other-project
# Production deploys ask for confirmation; skip the prompt with YES=1 (e.g. in scripts).

SHELL    := /bin/bash
PROJECT  ?= qiesto
FIREBASE ?= $(shell command -v firebase >/dev/null 2>&1 && echo firebase || echo npx -y firebase-tools)
FB       := $(FIREBASE) --project $(PROJECT)
PORT     ?= 5173
CHANNEL  ?= preview

.DEFAULT_GOAL := help
.PHONY: help install dev dev-emulators emulators build build-functions preview lint lint-functions \
        typecheck check deploy deploy-preview deploy-functions deploy-rules deploy-indexes \
        deploy-storage deploy-all logs clean confirm

## —— Setup ————————————————————————————————————————————————
install: ## Install frontend and functions dependencies
	npm ci
	npm ci --prefix functions

## —— Develop ——————————————————————————————————————————————
dev: ## Run the frontend dev server against the real Firebase project
	npx vite --port $(PORT)

dev-emulators: ##Run the frontend against local Firebase emulators (start `make emulators` first)
	VITE_USE_EMULATORS=true npx vite --port $(PORT)

emulators: build-functions ## Start the Firebase emulators (auth, firestore, functions, storage, UI on :4000)
	$(FB) emulators:start

## —— Quality ——————————————————————————————————————————————
lint: ## Lint the frontend
	npm run lint

lint-functions: ## Lint Cloud Functions
	npm run lint --prefix functions

typecheck: ## Type-check the frontend and functions
	npx tsc -p tsconfig.app.json --noEmit
	npm run build --prefix functions -- --noEmit

check: lint lint-functions typecheck build ## Run everything CI runs, plus typecheck

## —— Build ————————————————————————————————————————————————
build: ## Build the frontend into dist/
	npm run build

build-functions: ## Compile Cloud Functions (functions/lib)
	npm run build --prefix functions

preview: build ## Serve the production build locally
	npm run preview

## —— Deploy ———————————————————————————————————————————————
# Note: pushes to main already deploy the frontend via GitHub Actions
# (.github/workflows/deploy-frontend.yml). Functions, rules and indexes are only deployed from here.

deploy: confirm build ## Deploy the frontend to Firebase Hosting (live)
	$(FB) deploy --only hosting

deploy-preview: build ## Deploy the frontend to a temporary preview channel (CHANNEL=name, expires in 7d)
	$(FB) hosting:channel:deploy $(CHANNEL) --expires 7d

deploy-functions: confirm ## Deploy Cloud Functions
	$(FB) deploy --only functions

deploy-rules: confirm ## Deploy Firestore and Storage security rules
	$(FB) deploy --only firestore:rules,storage

deploy-indexes: confirm ## Deploy Firestore indexes
	$(FB) deploy --only firestore:indexes

deploy-all: confirm build ## Deploy hosting, functions, rules and indexes
	$(FB) deploy

## —— Ops ——————————————————————————————————————————————————
logs: ## Tail Cloud Functions logs
	$(FB) functions:log

clean: ## Remove build output
	rm -rf dist functions/lib

# Internal: production deploy guard
confirm:
	@if [ "$(YES)" != "1" ]; then \
		read -r -p "Deploy to PRODUCTION project '$(PROJECT)'? [y/N] " ans; \
		[ "$$ans" = "y" ] || [ "$$ans" = "Y" ] || { echo "Aborted."; exit 1; }; \
	fi

help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"} \
		/^## —— / { sub(/^## /, ""); printf "\n\033[1m%s\033[0m\n", $$0; next } \
		/^[a-zA-Z_-]+:.*##/ { sub(/^ +/, "", $$2); printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
