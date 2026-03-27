(async ()=>{
  try {
    const res = await fetch('http://user-service:4001/api/users');
    console.log('status', res.status);
    console.log(await res.text());
  } catch (e) {
    console.error('error', e && e.message);
  }
})();
