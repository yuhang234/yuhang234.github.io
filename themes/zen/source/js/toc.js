/**
 * 文章页左侧目录：滚动时高亮当前小节，点击平滑跳转。
 * 只做渐进增强——没有 .post-toc 或没有标题时直接退出，不影响正文阅读。
 */
(function () {
    var toc = document.querySelector('.post-toc');
    if (!toc) return;

    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    if (links.length === 0) return;

    var items = [];
    var targets = [];
    var seen = Object.create(null);

    links.forEach(function (link) {
        var raw = link.getAttribute('href').slice(1);
        var id;
        try {
            id = decodeURIComponent(raw);
        } catch (e) {
            id = raw;
        }
        var el = id ? document.getElementById(id) : null;
        // 同一个 id 可能出现多次（标题重复时 Hexo 会自动加后缀），没有目标就跳过
        items.push(link.parentElement);
        targets.push(el || null);
        seen[id] = true;
    });

    links.forEach(function (link) {
        link.addEventListener('click', function (event) {
            var raw = link.getAttribute('href').slice(1);
            var id;
            try {
                id = decodeURIComponent(raw);
            } catch (e) {
                id = raw;
            }
            var el = id ? document.getElementById(id) : null;
            if (!el) return;
            event.preventDefault();
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (history.replaceState) {
                history.replaceState(null, '', '#' + encodeURI(id));
            }
        });
    });

    var ticking = false;

    function update() {
        var active = -1;
        for (var i = 0; i < targets.length; i++) {
            var el = targets[i];
            if (!el) continue;
            if (el.getBoundingClientRect().top <= 120) active = i;
        }
        for (var j = 0; j < items.length; j++) {
            if (!items[j]) continue;
            items[j].classList.toggle('is-active', j === active && !!targets[j]);
        }
        ticking = false;
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
})();
