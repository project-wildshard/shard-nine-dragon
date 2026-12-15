# HOST-AUDIT HA22: the portal files under generic names

The format's `registeredJson.ts` still lists `world/portals/scene.json`
and `world/portals/sparks.json` because Nine r21 carries them, and no
planned upload frees them. Both already have generic families: a world
scene is `world/scenes/<id>.json`, a buffered field is
`world/fields/<id>.json` (same contracts, same readers through the plan
step's `scene` and the draw's `file`).

So a switch, `names`, off by default as the others: on, `portalLookRows`
writes `world/scenes/portals.json` and `world/fields/portal-sparks.json`
and the step names them. Off is the shipped build byte for byte.
`test/nine-portal-names.test.ts` checks both.

At Nine's next upload: add `names` to ON, build, walk the portals (the
ring, disc and sparks draw), upload, pin. Then the format drops the two
fixed names (and the `world/portals/` exact patterns in
`platformFileFamilies.ts`).
