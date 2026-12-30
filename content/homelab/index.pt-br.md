---
title: "Homelab"
description: "O rack que eu tenho em casa, o que roda nele e por que eu tenho um."
subtitle: "Eu testo as coisas aqui primeiro. Se eu gosto, elas vão comigo para o trabalho."
slug: "homelab"
draft: false
# The photo, and the machines in it from top to bottom. `at` is how far down the photo each
# one is, so its line lands on it (layouts/homelab/single.html). No address, machine name,
# domain or version goes on this page, nor how the network is reached (ADR-0008).
rack:
  heading: "O que tem no rack"
  photo: rack.webp
  alt: "Um rack pequeno prateado numa prateleira: controlador das ventoinhas, gateway e switch UniFi brancos, um patch panel com cabos brancos, três Raspberry Pis, um mini PC preto e um verde."
  units:
    - name: "Gateway e switch"
      at: 34
      text: "Rede é a minha praia, e aqui é tudo UniFi."
    - name: "Três Raspberry Pis"
      at: 63
      text: "Dois Pi 5 são nós do k3s. O Pi 4 roda o Home Assistant."
    - name: "Minisforum MS-A2"
      at: 79
      text: "Proxmox, dividido em dois: meu nó de IA e mais um nó do k3s."
    - name: "Mini PC da GMKtec"
      at: 91.5
      text: "Meu nó master principal do k3s."
  note: "Fora da foto: um NAS da Synology e um nobreak da UniFi. Todas as máquinas têm nomes de *Matrix*."
runs:
  heading: "O que roda nele"
  groups:
    - name: "Em casa"
      items:
        - name: "Jellyfin"
          text: "Com certeza o favorito. É ele que move as nossas noites de filme."
        - name: "Immich"
          text: "Fotos e vídeos, guardados em casa."
        - name: "Home Assistant"
          text: "A casa em si."
        - name: "Paperless-ngx"
          text: "Cartas e documentos, digitalizados e fáceis de achar."
        - name: "Khipu"
          url: https://github.com/italolelis/khipu
          text: "Meu próprio app de finanças pessoais, open source."
    - name: "Por baixo do capô"
      items:
        - name: "IA"
          text: "Um monte de agentes e skills em harnesses diferentes, tudo rodando pelo T3 Code, que é bem legal para o meu setup. Um deles é um agente de SRE que me ajuda a cuidar do cluster."
        - name: "Deploys"
          text: "O Ansible configura as máquinas, e o Flux entrega o que eu faço merge. O Renovate mantém tudo atualizado."
        - name: "CI"
          text: "GitHub Actions, nos meus próprios runners."
        - name: "Monitoramento"
          text: "Uptime Kuma e Beszel ficam de olho em tudo. O Headlamp me mostra o cluster."
---

## Kubernetes em casa?

Eu gosto, e é algo com que quero continuar em contato. É onde testo novos métodos de deploy, faço exercícios de disaster recovery e o que mais der vontade. A comunidade é forte, então quase tudo já existe para ele.

É um exagero para um homelab? Provavelmente. Mas com IA ficou muito mais fácil escrever e configurar do que nos meus velhos tempos de SRE.

## O dia em que o NVMe morreu

Ele simplesmente parou de funcionar, corrompido. Comprei um novo e, como tudo é código, reconstruí o servidor inteiro em menos de duas horas. Para mim, isso é paz de espírito. Está tudo com backup, em casa e fora dela, e eu consigo remontar tudo quando precisar.

## Do rack para o trabalho

O mesmo vale para o meu harness de IA. Eu experimento aqui e, se gosto, levo para o trabalho numa escala muito maior.
