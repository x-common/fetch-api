#!/bin/bash

# =============================================================================
# Documentation Generation Script for Fetch API Client
# =============================================================================
# 
# This script provides convenient commands for managing project documentation.
# It supports both HTML and Markdown output formats using TypeDoc.
#
# Usage:
#   ./docs.sh [command]
#
# Commands:
#   build     - Generate both HTML and Markdown documentation
#   html      - Generate HTML documentation only
#   markdown  - Generate Markdown documentation only  
#   clean     - Remove all generated documentation
#   serve     - Start local server for HTML docs (port 8080)
#   watch     - Watch for changes and regenerate (Markdown)
#   help      - Show this help message
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Command functions
cmd_build() {
    log_info "Generating complete documentation..."
    npm run docs:build
    log_success "Documentation generated successfully!"
    log_info "HTML documentation: docs-html/index.html"
    log_info "Markdown documentation: docs/README.md"
}

cmd_html() {
    log_info "Generating HTML documentation..."
    npm run docs:html
    log_success "HTML documentation generated: docs-html/index.html"
}

cmd_markdown() {
    log_info "Generating Markdown documentation..."
    npm run docs
    log_success "Markdown documentation generated: docs/README.md"
}

cmd_clean() {
    log_info "Cleaning documentation directories..."
    npm run docs:clean
    log_success "Documentation directories cleaned"
}

cmd_serve() {
    if [ ! -d "docs-html" ]; then
        log_warning "HTML documentation not found. Generating..."
        cmd_html
    fi
    
    log_info "Starting documentation server on http://localhost:8080"
    log_info "Press Ctrl+C to stop the server"
    npm run docs:serve
}

cmd_watch() {
    log_info "Starting documentation watch mode (Markdown)..."
    log_info "Press Ctrl+C to stop watching"
    npm run docs:watch
}

cmd_help() {
    echo "Documentation Generation Script for Fetch API Client"
    echo ""
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  build     - Generate both HTML and Markdown documentation"
    echo "  html      - Generate HTML documentation only"
    echo "  markdown  - Generate Markdown documentation only"
    echo "  clean     - Remove all generated documentation"
    echo "  serve     - Start local server for HTML docs (port 8080)"
    echo "  watch     - Watch for changes and regenerate (Markdown)"
    echo "  help      - Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 build         # Generate all documentation"
    echo "  $0 serve         # View HTML docs in browser"
    echo "  $0 clean         # Clean up generated files"
    echo ""
    echo "Documentation will be generated in:"
    echo "  - docs-html/     (Interactive HTML documentation)"
    echo "  - docs/          (Static Markdown documentation)"
}

# Main command dispatcher
case "${1:-help}" in
    "build")
        cmd_build
        ;;
    "html")
        cmd_html
        ;;
    "markdown")
        cmd_markdown
        ;;
    "clean")
        cmd_clean
        ;;
    "serve")
        cmd_serve
        ;;
    "watch")
        cmd_watch
        ;;
    "help"|"")
        cmd_help
        ;;
    *)
        log_error "Unknown command: $1"
        echo ""
        cmd_help
        exit 1
        ;;
esac