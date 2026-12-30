---
title: "Homelab"
description: "The rack I have at home, what runs on it, and why I keep one."
subtitle: "I try things here first. If I like them, they come to work with me."
slug: "homelab"
draft: false
# The photo, and the machines in it from top to bottom. `at` is how far down the photo each
# one is, so its line lands on it (layouts/homelab/single.html). No address, machine name,
# domain or version goes on this page, nor how the network is reached (ADR-0008).
rack:
  heading: "What’s in the rack"
  photo: rack.webp
  alt: "A small silver rack on a shelf: a fan controller, a white UniFi gateway and switch, a patch panel with white cables, three Raspberry Pis, a black mini PC and a green one."
  units:
    - name: "Gateway and switch"
      at: 34
      text: "Networking is my thing, and here it’s UniFi all the way."
    - name: "Three Raspberry Pis"
      at: 63
      text: "Two Pi 5s are k3s nodes. The Pi 4 runs Home Assistant."
    - name: "Minisforum MS-A2"
      at: 79
      text: "Proxmox, split in two: my AI node and an extra k3s node."
    - name: "GMKtec mini PC"
      at: 91.5
      text: "My main k3s master node."
  note: "Out of shot: a Synology NAS and a UniFi UPS. Every machine is named after *The Matrix*."
runs:
  heading: "What runs on it"
  groups:
    - name: "At home"
      items:
        - name: "Jellyfin"
          text: "The favourite, for sure. It powers our movie nights."
        - name: "Immich"
          text: "Photos and videos, kept at home."
        - name: "Home Assistant"
          text: "The house itself."
        - name: "Paperless-ngx"
          text: "Letters and documents, scanned and easy to find."
        - name: "Khipu"
          url: https://github.com/italolelis/khipu
          text: "My own personal finance app, open source."
    - name: "Under the hood"
      items:
        - name: "AI"
          text: "A bunch of agents and skills across different harnesses, all run from T3 Code, which is quite nice for my setup. One of them is an SRE agent that helps me look after the cluster."
        - name: "Deploys"
          text: "Ansible sets up the machines, and Flux ships whatever I merge. Renovate keeps it all up to date."
        - name: "CI"
          text: "GitHub Actions, on my own runners."
        - name: "Monitoring"
          text: "Uptime Kuma and Beszel watch over everything. Headlamp shows me the cluster."
---

## Kubernetes, at home?

I like it, and it’s something I want to stay in touch with. It’s where I test new deployment methods, run disaster recovery exercises, and try whatever else I feel like. The community is strong, so almost everything is available for it.

Is it overkill for a homelab? Probably. But with AI it’s much easier to write and configure than it was in my old SRE days.

## The day the NVMe died

It simply stopped working, corrupted. I bought a new one and, with everything as code, rebuilt the whole server in less than two hours. For me, that is peace of mind. Everything is backed up, on-site and off-site, and I can put it all back together whenever I need to.

## From the rack to work

The same goes for my AI harness. I try things here, and if I like them I port them to work at a much bigger scale.
