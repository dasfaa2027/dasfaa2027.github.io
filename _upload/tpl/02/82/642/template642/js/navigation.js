(() => {
    const nav = document.querySelector('.main-nav');
    const toggle = document.querySelector('.mobile-menu-toggle');
    if (!nav || !toggle) return;

    const mobile = window.matchMedia('(max-width: 768px)');
    const workshops = nav.querySelector('.workshops-nav');
    const link = workshops.querySelector('a');

    // Use the same static, alphabetized directory for the page and every menu.
    async function addWorkshopMenu() {
        let source = document;
        if (!document.querySelector('.workshop-list')) {
            const response = await fetch(link.href);
            if (!response.ok) return;
            source = new DOMParser().parseFromString(await response.text(), 'text/html');
        }

        const menu = document.createElement('ul');
        menu.className = 'dropdown-menu';
        menu.id = 'workshop-menu';
        for (const entry of source.querySelectorAll('.workshop-list li a')) {
            const item = document.createElement('li');
            const anchor = entry.cloneNode(false);
            const name = entry.querySelector('.workshop-name').textContent;
            const code = entry.querySelector('.workshop-code').textContent;
            anchor.textContent = name + ' (' + code.replace(' ', '\u00a0') + ')';
            item.append(anchor);
            menu.append(item);
        }
        if (!menu.childElementCount) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'workshop-toggle';
        button.setAttribute('aria-label', 'Workshop websites');
        button.setAttribute('aria-controls', menu.id);
        workshops.append(button, menu);
        bindDropdown(workshops, button);
    }

    function setOpen(item, open) {
        item.classList.toggle('menu-open', open);
        if (!open) item.classList.remove('hover-open');
        item.querySelector('[aria-expanded]').setAttribute('aria-expanded', String(open));
    }

    function closeAll() {
        nav.querySelectorAll('.menu-open').forEach(item => setOpen(item, false));
    }

    function bindDropdown(item, control) {
        item.classList.add('has-dropdown-menu');
        control.setAttribute('aria-expanded', 'false');
        control.addEventListener('click', event => {
            event.preventDefault();
            const open = !item.classList.contains('menu-open') || item.classList.contains('hover-open');
            closeAll();
            setOpen(item, open);
        });
        item.addEventListener('pointerenter', event => {
            if (!mobile.matches && event.pointerType === 'mouse') {
                closeAll();
                setOpen(item, true);
                item.classList.add('hover-open');
            }
        });
        item.addEventListener('pointerleave', event => {
            if (!mobile.matches && event.pointerType === 'mouse' && !item.querySelector(':focus-visible')) {
                setOpen(item, false);
            }
        });
        item.addEventListener('focusout', event => {
            if (!item.contains(event.relatedTarget)) setOpen(item, false);
        });
        item.addEventListener('keydown', event => {
            if (event.key === 'Escape' && item.classList.contains('menu-open')) {
                event.stopPropagation();
                setOpen(item, false);
                control.focus();
            }
        });
    }

    function setMobileOpen(open) {
        nav.classList.toggle('mobile-open', open);
        toggle.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', String(open));
        if (!open) closeAll();
    }

    nav.querySelectorAll('.nav-menu > li').forEach(item => {
        if (item.querySelector('.dropdown-menu')) bindDropdown(item, item.querySelector('a'));
    });
    // A same-page jump to Accepted Workshops does not reload the header.
    link.addEventListener('click', () => setMobileOpen(false));
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => setMobileOpen(!nav.classList.contains('mobile-open')));
    mobile.addEventListener('change', () => setMobileOpen(false));
    document.addEventListener('click', event => {
        if (!nav.contains(event.target) && !toggle.contains(event.target)) setMobileOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('mobile-open')) {
            setMobileOpen(false);
            toggle.focus();
        }
    });

    // The Workshops link still works if the dropdown cannot be loaded.
    addWorkshopMenu().catch(error => console.warn('Workshop menu unavailable', error));
})();
