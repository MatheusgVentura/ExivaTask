# ExivaTask — RubinOT Bounty Task Advisor

Assistente determinístico, 100% local e gratuito (sem IA em runtime) com estética inspirada no cliente clássico/moderno do **Tibia**, projetado para otimizar decisões de **Bounty Tasks** no **RubinOT** em tempo real. O Tibia original serve apenas como base de dados.

## 1. Problema que Resolve
Ao girar a roleta de Bounty Tasks, o jogador precisa cruzar rapidamente vários fatores para não perder tempo, supply ou morrer (HS):
- Level do personagem vs. level real do respawn (que em OTs como o RubinOT pode divergir do TibiaWiki);
- Modificador **Elite** e tier da task, indicado pelas estrelas do escudo (**Bronze ★ / Prata ★★ / Ouro ★★★ / Platina ★★★★**);
- Fraquezas e imunidades elementais compatíveis com a vocação;
- Riscos ocultos do kit da criatura (vê invisível, imune a paralyze, *chain* letal solo, mana drain);
- Gestão de **Bounty Points**, **Elite Bounty Points (EBP)** e upgrades do **Bounty Talisman**.

O **ExivaTask** transforma toda essa análise em um motor de regras instantâneo para ficar aberto no segundo monitor enquanto você joga.

---

## 2. Funcionalidades Principais

### 2.1. Painel do Personagem (Reativo em Tempo Real)
Qualquer alteração recalcula instantaneamente o ranking, os elementos e os alertas, com persistência automática em `localStorage`:
- **Vocação:** Elder Druid (`ED`), Master Sorcerer (`MS`), Elite Knight (`EK`), Royal Paladin (`RP`), Monk (`MO`).
- **Level:** numérico, atualiza cálculos de risco na hora.
- **Modificador de Risco:** `Elite` (a criatura causa +75% de dano e recebe 25% menos; valores do Tibia original, a confirmar no RubinOT).
- **Controle de Recursos:** Reroll Tokens atuais (teto 10 ou 20).

### 2.2. Avaliador da Roleta (3 Slots)
- Seleção rápida das 3 criaturas sorteadas (com busca/autocomplete) + Tier da task (`Bronze 1x`, `Prata 2x`, `Ouro 4x`, `Platina 8x`; valores do Tibia original, a confirmar no RubinOT).
- **Score de 0 a 100** com veredito visual imediato:
  - `PEGAR` (verde)
  - `OK` (amarelo)
  - `REROLL` (vermelho)
- Exibição direta de: **HP / XP**, **Melhor Elemento** para a vocação atual (com `%`), **Melhor Respawn** e **Alertas de Trap**.

### 2.3. Motor de Score Determinístico (`scoreEngine.ts`)
Regras puras em TypeScript sem chamadas externas:
1. **Filtro de Sobrevivência (prioridade máxima):** penaliza pesadamente respawns muito acima do level do char, agravado por `Elite`. Criaturas com tags letais (ex.: `chain_solo_lethal`) recebem corte severo.
2. **Afinidade Elemental por Vocação:** avalia apenas os elementos relevantes da vocação selecionada (ex.: `Ice`/`Earth` para ED; `Fire`/`Energy`/`Death` para MS; `Physical` para EK; `Holy`/`Physical` para RP; `Physical`/`Energy`/`Earth` para Monk, conforme a arma) e alerta em caso de resistência ou imunidade.
3. **Eficiência de Conclusão:** bonifica HP baixo e respawns de alta densidade quando o level do jogador está confortável.
4. **Multiplicador de Tier Seguro:** bônus de `Prata`/`Ouro`/`Platina` **só é aplicado se a criatura passar no filtro mínimo de sobrevivência**, evitando recomendar armadilhas só pelo multiplicador.

### 2.4. Calibração Local (Overrides do RubinOT)
- Permite sobrescrever o `levelRec` de qualquer respawn ou marcar uma criatura manualmente como `Trap` / `Favorita` direto na interface.
- Salvo separadamente no `localStorage`, preservando intacto o arquivo base `creatures.json`.

### 2.5. Calculadora do Bounty Talisman & EBP
- Controle dos níveis atuais de `Damage Boost`, `Life Leech`, `Loot Boost` e `Bestiary Boost`.
- Progressão de custo automática: `5 → 17 → 29 → 41...` (fórmula `custo(nivel) = 5 + 12 * (nivel - 1)`).
- Mostra com os pontos atuais exatamente quais upgrades já podem ser comprados e quanto falta para o próximo.
- Tracker de metas de **Elite Bounty Points (EBP)**:
  - `1.000 EBP`: Dobro do limite de Reroll Tokens (10 → 20).
  - `2.500 EBP`: Bounty Talisman ativo em Weekly Tasks.
  - Comparativo com compra de *Promotion Points* (Wheel of Destiny).

---

## 3. Fontes de Dados & Pipeline Offline
O app **não faz scraping em tempo real**. Os dados são coletados sob demanda por scripts locais e salvos em JSON estático:

| Fonte | Dados Extraídos | Regras de Coleta |
| :--- | :--- | :--- |
| **TibiaWiki (Action API)** | `hp`, `xp`, `speed`, fraquezas elementais (`%`), `senseinvis`, `paraimmune`, locais base | Endpoint público `tibia.fandom.com/api.php` (parsing do `Infobox_Creature`) |
| **RubinOT Wiki** | Pool de Bounty/Linked Tasks, regras e ajustes específicos do servidor | Respeitar `robots.txt`: `Crawl-delay: 1`, uso permitido de `/JSON/` e `/sitemap.xml`, nunca acessar `/admin/` ou `/api/` |

---

## 4. Identidade Visual (Estética Tibia)
- **Layout:** molduras chanfradas (`bevel`) inspiradas no cliente do Tibia, fundo escuro (`#1f1f1f` / `#2b2b2b` / `#3a3a3a`), tipografia compacta (`Verdana`, `Tahoma`), alta densidade de informação para leitura rápida.
- **Cores Elementais:**
  - `Ice`: `#46C1FF` | `Earth`: `#4DFF4D` | `Fire`: `#FF5A36` | `Energy`: `#B66CFF` | `Holy`: `#FFE866` | `Death`: `#B0B0B0` | `Physical`: `#E0C8A0`
- **Bordas de Tier:** Bronze (`#b0713a`), Prata (`#b8c4cc`), Ouro (`#e5b842`), Platina (`#63e6e2`).

---

## 5. Stack & Estrutura do Repositório
- **Front-end:** React + TypeScript + Vite + Tailwind CSS
- **Ingestão de Dados:** Python 3 (`requests`, `beautifulsoup4`)
- **Hospedagem:** Estática (local via Vite, Vercel ou GitHub Pages)

```text
exiva-task/
├── PROJETO.md
├── AGENTS.md
├── scripts/
│   ├── fetch_tibiawiki.py       # Coleta base do Infobox_Creature
│   └── merge_rubinot.py         # Mescla dados do RubinOT Wiki (/JSON/) -> creatures.json
├── src/
│   ├── core/
│   │   ├── types.ts             # Tipos compartilhados (Creature, PlayerState, EvalResult)
│   │   ├── scoreEngine.ts       # Motor determinístico de pontuação e veredito
│   │   └── talismanMath.ts      # Progressão 5 -> 17 -> 29... e metas de EBP
│   ├── data/
│   │   └── creatures.json       # Base consolidada e versionada
│   ├── components/
│   │   ├── CharacterPanel.tsx   # Vocação, Level, Elite (tempo real)
│   │   ├── RouletteBoard.tsx    # Seleção dos 3 slots da roleta + autocomplete
│   │   ├── TaskResultCard.tsx   # Card ranqueado com veredito, elemento e alertas
│   │   └── TalismanPanel.tsx    # Calculadora de Bounty Points e EBP
│   ├── index.css                # Classes temáticas .tibia-panel, .tibia-inset, .tibia-btn
│   └── App.tsx
```

---

## 6. Roadmap
- [x] **Fase 1 (MVP):** Painel do personagem reativo, 3 slots da roleta, `scoreEngine.ts` e estética Tibia base.
- [ ] **Fase 2 (Dados):** Scripts Python para popular `creatures.json` via TibiaWiki Action API + JSONs do RubinOT Wiki.
- [ ] **Fase 3 (Utilitários):** Calculadora do Bounty Talisman + sistema de overrides locais (`localStorage`) + autocomplete nos slots.
- [ ] **Fase 4 (Polish):** Suporte a PWA, export/import de configurações em JSON, ícones/sprites temáticos e filtro de compatibilidade com equipamento ativo.