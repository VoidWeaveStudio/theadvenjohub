# Beyond the Veil: rarity visual standard

Canonical direction (30 Dec 2026): effects must be comparable in quality within a rank, but individually themed to the companion's world and element. Higher ranks must feel visually more alive and elaborate, not simply recolored.

| Rank | Quality target | Motion |
| --- | --- | --- |
| Common | Distinct polished world illustration, frames, icons and map; simple readable interface | Static, existing basic transitions |
| Rare | Elaborate world-specific ornaments, illuminated details and reusable rare visual tier | Composited scenery drift, subtle portrait idle, atmosphere, glowing motif and active waypoint; max 16 particles desktop / 12 mobile; all rare worlds use the same effect budget with world-specific colors, shapes and movement |
| Mythic | Rich multilayer world, distinctive arrival, context-responsive world details | Higher tier of motion than rare; same complexity across mythic companions, distinct motif per world; prototype and approval pending |
| Legendary | Most elaborate, fully living scene and interface, interactive high-quality animated models | Dedicated layered environment and animations, meaningful interactions, consistent quality across legendaries; prototype and approval pending |

Aurelia (Emberreach) is the first rare pilot: artwork from the approved Beyond-the-Veil Rare Companions roster, with original Emberreach scene atlas; CSS effects, no new rigged 3D model. `data-rarity` selects the shared motion profile; `data-world` controls theme art/colors. Keep motion cosmetic, isolated from gameplay and server state. Pause hidden tabs, honor prefers-reduced-motion, and keep mobile layout usable. Never deploy test selection to production. Future mythic and legendary standards are design targets, not implemented features.

Review links: local isolated preview opens only the requested companion directly (no intro or companion chooser). User approved rare gentle motion/particles after Aurelia review. Luma uses the same tier budget, with diamond-shaped crystal glints and a light-spectrum atmosphere.

Rare batch complete: Torven storm glints, Karb luminous mechanical motes, Tavi lotus pollen, Siver ice motes, Somna dream pollen. Same CSS motion intensity and particle count; one portrait and original atlas per world; mobile maps open first with native aspect, six locations. No automatic NFT issuance or changes to economy.
