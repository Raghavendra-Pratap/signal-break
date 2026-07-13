# Signal Break — QR Maze

Walk a live QR code as a 3D maze. Flip modules, watch a real scanner decode, and push error correction to the edge.

## The Problem

QR codes feel like black boxes: either they scan or they don’t. Almost nobody gets a feel for the “cushion” — how much damage Reed–Solomon can absorb before the signal dies — or what it means to retune a payload instead of just breaking it.

## What It Does

- Turns a real QR matrix into a walkable maze (dark modules = walls, light = land)
- Lets you flip modules while a live decoder reports what scanners would read
- Runs four disciplines: **Survive** (damage without losing the original read), **Hijack** (retune to a new message), **Kill Shot** (drop the signal with few flips), **Cold Case** (restore a damaged code)
- Ships a **Field Ops** hub: tutorial, mixed campaign (10 cases), and endless per-discipline tracks with best/last scores
- Supports multiple cameras, environments, and palettes so the maze stays readable and playable

## Architecture Overview

Campaign state drives screens and progression; a play session owns the live maze grid, movement, and decode-after-flip loop. Scoring and persistence close the loop back into unlocks and discipline stats. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full hub.

## Tech Stack

React · Three.js · React Three Fiber · Vite · TypeScript · QR encode/decode libraries

## Download

*[Placeholder — link build / repo when published]*

## Status

Playable campaign + Field Ops hub. Public deploy URL TBD.

→ [See Architecture](./ARCHITECTURE.md)
