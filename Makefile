# GenLink — common developer commands.
# Run `make` or `make help` to list them.
#
# Works in the main checkout and in git worktrees: in a worktree, `make dev` (and friends)
# link node_modules and .env from the main checkout automatically, so a fresh worktree runs as-is.
#
# Firebase project: qiesto (see .firebaserc). Override with: make deploy PROJECT=other-project
# Production deploys ask for confirmation; skip the prompt with YES=1 (e.g. in scripts).

SHELL    := /bin/bash
PROJECT  ?= qiesto
FIREBASE ?= $(shell command -v firebase >/dev/null 2>&1 && echo firebase || echo npx -y firebase-tools)
FB       := $(FIREBASE) --project $(PROJECT)
PORT     ?= 5173
CHANNEL  ?= preview
EXPIRES  ?= 7d

# Root of the main checkout (same as the current directory when not in a worktree)
MAIN_CHECKOUT := $(shell dirname "$$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)" 2>/dev/null)
BRANCH        := $(shell git rev-parse --abbrev-ref HEAD 2>/dev/null)

.DEFAULT_GOAL := help
.PHONY: help install deps deps-functions dev dev-emulators emulators build build-functions preview lint \
        lint-functions typecheck check deploy deploy-preview deploy-functions deploy-rules deploy-indexes \
        deploy-all logs clean confirm og-images

## —— Setup ————————————————————————————————————————————————
install: ## Install dependencies locally (replaces linked node_modules in a worktree)
	@if [ -L node_modules ]; then rm node_modules; fi
	@if [ -L functions/node_modules ]; then rm functions/node_modules; fi
	npm ci
	npm ci --prefix functions

deps: ## Make sure frontend deps and .env exist (links them from the main checkout in a worktree)
	@if [ ! -e node_modules ]; then \
		if [ "$(MAIN_CHECKOUT)" != "$(CURDIR)" ] && [ -d "$(MAIN_CHECKOUT)/node_modules" ]; then \
			ln -s "$(MAIN_CHECKOUT)/node_modules" node_modules && echo "→ Linked node_modules from $(MAIN_CHECKOUT)"; \
		else npm ci; fi; \
	fi
	@if [ ! -e .env ] && [ "$(MAIN_CHECKOUT)" != "$(CURDIR)" ] && [ -f "$(MAIN_CHECKOUT)/.env" ]; then \
		ln -s "$(MAIN_CHECKOUT)/.env" .env && echo "→ Linked .env from $(MAIN_CHECKOUT)"; \
	fi
	@if [ ! -e .env ]; then echo "⚠  No .env found: copy .env.example to .env and fill in the Firebase config."; fi

deps-functions: ## Make sure Cloud Functions deps exist (linked from the main checkout in a worktree)
	@if [ ! -e functions/node_modules ]; then \
		if [ "$(MAIN_CHECKOUT)" != "$(CURDIR)" ] && [ -d "$(MAIN_CHECKOUT)/functions/node_modules" ]; then \
			ln -s "$(MAIN_CHECKOUT)/functions/node_modules" functions/node_modules && echo "→ Linked functions/node_modules from $(MAIN_CHECKOUT)"; \
		else npm ci --prefix functions; fi; \
	fi

## —— Develop ——————————————————————————————————————————————
dev: deps ## Run the frontend dev server against the real Firebase project (PORT=5173)
	@echo "→ Branch: $(BRANCH)  ·  $(CURDIR)"
	npx vite --port $(PORT)

dev-emulators: deps ## Run the frontend against local Firebase emulators (start `make emulators` first)
	VITE_USE_EMULATORS=true npx vite --port $(PORT)

emulators: build-functions ## Start the Firebase emulators (auth, firestore, functions, storage, UI on :4000)
	$(FB) emulators:start

## —— Quality ——————————————————————————————————————————————
lint: deps ## Lint the frontend
	npm run lint

lint-functions: deps-functions ## Lint Cloud Functions
	npm run lint --prefix functions

typecheck: deps deps-functions ## Type-check the frontend and functions
	npx tsc -p tsconfig.app.json --noEmit
	npm run build --prefix functions -- --noEmit

check: lint lint-functions typecheck build ## Run everything CI runs, plus typecheck

## —— Build ————————————————————————————————————————————————
build: deps ## Build the frontend into dist/
	npm run build

build-functions: deps-functions ## Compile Cloud Functions (functions/lib)
	npm run build --prefix functions

preview: build ## Serve the production build locally
	npm run preview

og-images: ## Retake the link-preview images in public/og/ (needs `make dev` running with live data off; BASE=, ONLY="home organizers")
	npm exec --yes --package=playwright@1 -- playwright install chromium
	BASE="$(BASE)" ONLY="$(ONLY)" npm exec --yes --package=playwright@1 -- node scripts/og-images.mjs

## —— Deploy ———————————————————————————————————————————————
# Note: pushes to main already deploy the frontend via GitHub Actions
# (.github/workflows/deploy-frontend.yml). Functions, rules and indexes are only deployed from here.

deploy: confirm build ## Deploy the frontend to Firebase Hosting (live)
	$(FB) deploy --only hosting

deploy-preview: build ## Deploy the frontend to a temporary preview channel (CHANNEL=name; same name keeps the same URL; EXPIRES=7d, up to 30d)
	$(FB) hosting:channel:deploy $(CHANNEL) --expires $(EXPIRES)

deploy-functions: confirm deps-functions ## Deploy Cloud Functions
	$(FB) deploy --only functions

deploy-rules: confirm ## Deploy Firestore and Storage security rules
	$(FB) deploy --only firestore:rules,storage

deploy-indexes: confirm ## Deploy Firestore indexes
	$(FB) deploy --only firestore:indexes

deploy-all: confirm build deps-functions ## Deploy hosting, functions, rules and indexes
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

check-site: ## Check redesigned public and auth pages against the site craft rules
	node scripts/check-site.mjs
