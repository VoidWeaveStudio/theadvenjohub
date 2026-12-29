export type LaunchScope = {projectId:string; revisionId:string; commitSha:string; artifactSha:string; artifactKey:string; sessionRef:string; principal:string|null};
export type LaunchGrant = {url:string; method:"POST"; grant:string; expiresAt:number};
export type DeliveryAdapter = {issueLaunch(scope:LaunchScope):LaunchGrant|Promise<LaunchGrant>};
