#!/bin/sh
# compiles the simulation core to WebAssembly
cd "$(dirname "$0")" && rustc --edition 2021 --target wasm32-unknown-unknown -C opt-level=3 -C panic=abort -C target-feature=+bulk-memory --crate-type cdylib -C link-arg=--import-memory -C strip=symbols -C link-arg=-zstack-size=262144 lib.rs -o sim.wasm
