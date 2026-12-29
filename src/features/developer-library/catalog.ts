import repositoryRaw from "./data/repositories.json";
import candidateRaw from "./data/candidate-repositories.json";
import { validateRepositoryCatalog } from "./repository-schema";
import rawCatalog from "./data/three-catalog.json";
import rawLedger from "./data/three-release-history.json";
import { validateCatalog, validateReleaseLedger } from "./schema";
export const catalog = validateCatalog(rawCatalog);
export const releaseLedger = validateReleaseLedger(rawLedger,catalog);

export const repositoryCatalog = validateRepositoryCatalog([...repositoryRaw,...candidateRaw]);
