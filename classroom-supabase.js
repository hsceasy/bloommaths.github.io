// Production classroom project. Public publishable key only; authorization is enforced by database RLS/RPCs.
const URL='https://srzfbojjtrbmflhsgczt.supabase.co';
const PUBLIC_KEY='sb_publishable_rBrE4fngo6aZVw_s3ln2nw_ndnOejQ3';
export function classroomConfig(){
 if(typeof location!=='undefined' && /(?:^|\/)viorosa-testing(?:\/|$)/i.test(location.pathname)) throw new Error('Production classroom configuration must not be deployed to the testing repository.');
 return {url:URL,key:PUBLIC_KEY};
}
