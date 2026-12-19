// 공개 데이터만 가져온 후 기존 홈페이지 스크립트를 실행한다.
// 실패 시 오래된 정적 데이터로 대체하지 않는다 (비공개 전환 보호).
(async () => {
  try {
    const r = await fetch('https://wiki.hinpress.xyz/portfolio/index.php?public_api=1', {cache:'no-store', credentials:'omit'});
    if (!r.ok) throw new Error('API ' + r.status);
    const data = await r.json();
    if (!Array.isArray(data.projects)) throw new Error('Invalid data');
    // API에서 허용한 이미지 주소와 데이터 형식만 화면에 전달한다.
    const imageURL = value => typeof value === 'string' && /^https:\/\/wiki\.hinpress\.xyz\/portfolio\/index\.php\?public_image=[1-9][0-9]{0,18}$/.test(value) ? value : '';
    const fields = ['title','subtitle','year','specs','size','client','category','description'];
    window.projects = data.projects.map(project => {
      if (!project || !Number.isSafeInteger(project.id) || project.id < 1 || !Array.isArray(project.images)) throw new Error('Invalid project');
      const clean = {id: project.id, mainImageSize: ['s','m','l'].includes(project.mainImageSize) ? project.mainImageSize : 'm'};
      for (const key of fields) clean[key] = typeof project[key] === 'string' ? project[key] : '';
      // 대표 이미지의 빈 자리는 보존하고 상세 이미지의 배치도 유지한다.
      clean.images = [imageURL(project.images[0]), ...project.images.slice(1).map(item => ({src: imageURL(item?.src), span: item?.span === 2 ? 2 : 1}))];
      return clean;
    });
    const script = document.createElement('script');
    script.src = 'script.js';
    script.onerror = () => showError();
    document.body.append(script);
  } catch (e) { showError(); }
  function showError(){
    const el = document.createElement('div');
    el.setAttribute('role','alert');
    el.style.cssText='position:fixed;top:70px;left:20px;right:20px;z-index:99999;background:white;padding:20px;border:1px solid black';
    el.textContent='작업 데이터를 불러오지 못했습니다. 새로고침해 주세요.';
    document.body.append(el);
  }
})();
