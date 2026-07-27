const address = "mn_addr_preprod13sn5e6qcwf3z7hw8rgupra8qjvqa8amj2azv6fuzfmn37a3yqsrsm627nt";
fetch('https://indexer.preprod.midnight.network/api/v4/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: `{ unshieldedBalances(where: {address: {eq: "${address}"}}) { nodes { amount coinType } } }`
  })
}).then(r=>r.json()).then(d=>console.log(JSON.stringify(d, null, 2))).catch(console.error);
