# The offline performance policy lives here now

Lane zone-last, 2026-12-18. The sdk kept a list of six older zones that
get a warning instead of a refusal on offline performance (Jake's P4
policy). Jake wants zone names out of the sdk, so each of the six
declares it in its own package.json:
`"wildshard": { "offlinePerformance": "warn" }`. package.json is not
part of the uploaded tree or its hash (upload reads only its version),
so nothing is re-uploaded. Until the next sdk release the list still
decides; after it, this field does.
