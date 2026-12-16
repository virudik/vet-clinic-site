(function () {
  "use strict";

  var GROUPS = [
    {
      title: "Выезд",
      text: "Врач приезжает к вам. В стоимость вызова входит только приезд.",
      names: ["Вызов врача на дом"]
    },
    {
      title: "Осмотр",
      text: "Клинический осмотр по системам и консультации.",
      names: [
        "Клиническое обследование животного",
        "Консультации по Зооветеринарным вопросам",
        "Исследование слизистых оболочек",
        "Исследование лимфатических узлов",
        "Исследование опорно-двигательного аппарата",
        "Вагинальное исследование",
        "Исследовапие системы кровообращення",
        "Исследование дыхательной системы",
        "Исследование системы органов пищеварения",
        "Исследование мочеполовой системы",
        "Исследование нервной системы"
      ]
    },
    {
      title: "Диагностика и анализы",
      text: "УЗИ, рентген, ЭКГ, забор проб и лабораторные исследования.",
      names: [
        "Дополнительные методы диагностики",
        "Взятие анализов",
        "Анализы"
      ]
    },
    {
      title: "Процедуры",
      text: "Инъекции, капельницы и помощь при мочеиспускании.",
      names: [
        "Терапия",
        "Мануальное опорожнение и катетеризация мочевого пузыря"
      ]
    },
    {
      title: "Уход и профилактика",
      text: "Гигиена, вакцинация, чипирование и зубы.",
      names: [
        "Гигиенические услуги",
        "Санитарная стрижка животных",
        "Вакцинация",
        "Чипирование",
        "Стоматология (без учета наркоза и доп. услуг)"
      ]
    },
    {
      title: "Хирургия и анестезия",
      text: "Операции, родовспоможение, седация и наркоз. Расходники — как указано в названии раздела.",
      names: [
        "Родовспоможение (без учета стоимости доп.услуг)",
        "Хирургия (без учета наркоза и доп. услуг)",
        "Общая хирургия (без учета наркоза и доп. услуг)",
        "Ампутация хвоста (без учета наркоза и доп. услуг)",
        "Седация",
        "Общий наркоз",
        "Выведение из наркоза",
        "Анестезия",
        "Наложение швов"
      ]
    },
    {
      title: "Эвтаназия и кремация",
      text: "Стоимость — в прайсе. Часть дополнительных услуг без указанной цены.",
      names: [
        "Эвтаназия",
        "Общая кремация",
        "Индивидуальная кремация",
        "Дополнительные услуги индивидуальной кремации"
      ]
    }
  ];

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  function fetchJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + " → " + res.status);
      return res.json();
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function norm(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/\s+/g, " ")
      .trim();
  }

  function plural(n, one, few, many) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function priceLabel(item) {
    if (item && item.price && typeof item.price.text === "string" && item.price.text.trim()) {
      return item.price.text.trim();
    }
    return "по договорённости";
  }

  function eachItem(category, cb) {
    (category.items || []).forEach(function (item) { cb(item, null); });
    (category.subcategories || []).forEach(function (sub) {
      (sub.items || []).forEach(function (item) { cb(item, sub); });
    });
  }

  function countItems(category) {
    var n = 0;
    eachItem(category, function () { n += 1; });
    return n;
  }

  function safeHttp(url) {
    var value = String(url || "").trim();
    if (/^https:\/\/[^\s]+$/i.test(value)) return value;
    return "";
  }

  function safeTel(phone) {
    var digits = String(phone || "").replace(/[^\d+]/g, "");
    if (/^\+?\d{6,15}$/.test(digits)) return "tel:" + digits;
    return "";
  }

  function setText(selector, text) {
    if (text == null) return;
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = text;
    });
  }

  function bindPhones(href, label) {
    document.querySelectorAll("a.js-phone").forEach(function (link) {
      if (href) link.href = href;
      // Кнопки сохраняют свою подпись («Позвонить», «Вызвать врача»), номер получают только ссылки с номером.
      if (link.classList.contains("js-phone-number") && label) {
        link.textContent = label;
      }
    });
  }

  function formatRub(item) {
    if (item && item.price && typeof item.price.amount === "number") {
      return String(item.price.amount).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
    }
    return priceLabel(item);
  }

  var ICONS = {
    "Выезд": '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M12 17.2s-2.6-1.6-2.6-3.3a1.5 1.5 0 0 1 2.6-.9 1.5 1.5 0 0 1 2.6.9c0 1.7-2.6 3.3-2.6 3.3z"/>',
    "Осмотр": '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M4 3h3M13 3h3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
    "Диагностика и анализы": '<path d="M9 3h6"/><path d="M10 3v6.5L5.2 18a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 9.5V3"/><path d="M7.5 15h9"/>',
    "Процедуры": '<path d="m14.5 3.5 6 6"/><path d="m17 6-9.5 9.5L4 19l1-4L14.5 5.5"/><path d="m11 8 3 3"/><path d="M19 16v4M17 18h4"/>',
    "Уход и профилактика": '<circle cx="12" cy="14" r="3"/><circle cx="6.5" cy="9" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><circle cx="17.5" cy="9" r="1.8"/>',
    "Хирургия и анестезия": '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.2 7.7 20 18"/><path d="M8.2 16.3 20 6"/>',
    "Эвтаназия и кремация": '<path d="M12 20s-7-4.2-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.8 12 20 12 20z"/>',
    "Другие разделы": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M8.5 11h7M8.5 15h7"/>'
  };

  function decorateGroups() {
    document.querySelectorAll("#service-groups .group").forEach(function (card, i) {
      var h = card.querySelector("h3");
      if (!h || card.querySelector(".group-icon")) return;
      var paths = ICONS[h.textContent.trim()] || ICONS["Другие разделы"];
      var icon = document.createElement("span");
      icon.className = "group-icon tone-" + (i % 4);
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + "</svg>";
      card.insertBefore(icon, h);
      card.setAttribute("data-reveal", "");
    });
  }

  function bindExternal(selector, url, label) {
    document.querySelectorAll(selector).forEach(function (link) {
      if (!url) {
        link.hidden = true;
        return;
      }
      link.hidden = false;
      link.href = url;
      if (label) link.textContent = label;
    });
  }

  function isDraft(site) {
    var name = String(site.clinicName || "").trim();
    var phone = String(site.phoneDisplay || "") + String(site.phoneTel || "");
    var tg = String(site.telegramUrl || "");
    return name === "Название клиники" || phone.indexOf("000") !== -1 || /t\.me\/username/i.test(tg);
  }

  function syncHeaderHeight() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  }

  function fillVisitOptions(category) {
    var list = document.getElementById("visit-options");
    if (!list || !category) return;
    list.textContent = "";
    (category.items || []).forEach(function (item) {
      var li = el("li");
      li.appendChild(el("span", "svc", item.service));
      var cost = el("span", "cost", priceLabel(item));
      if (priceLabel(item) === "по договорённости") cost.classList.add("is-ask");
      li.appendChild(cost);
      list.appendChild(li);
    });
  }

  function findVisitCategory(price) {
    var categories = price.categories || [];
    for (var i = 0; i < categories.length; i++) {
      if (categories[i].name === "Вызов врача на дом") return categories[i];
    }
    return null;
  }

  function findMkadItem(category) {
    var items = (category && category.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (/пределах МКАД/i.test(items[i].service || "")) return items[i];
    }
    return null;
  }

  function renderSite(site, price) {
    setText(".js-clinic", site.clinicName || "Название клиники");
    setText(".js-area", site.area || "");
    setText(".js-hero-title", site.heroTitle || "Врач приезжает на дом");
    setText(".js-hero-lead", site.heroLead || "");
    setText(".js-hero-area-label", site.heroAreaLabel || "в пределах МКАД");
    setText(".js-address", site.address || "");

    var address = String(site.address || "").trim();
    setText(".js-address", address);
    var addressRow = document.getElementById("address-row");
    if (addressRow) addressRow.hidden = !address || address === "Адрес клиники";

    var hours = String(site.hours || "").trim();
    setText(".js-hours", hours);
    var hoursRow = document.getElementById("hours-row");
    if (hoursRow) hoursRow.hidden = !hours;

    var visit = findVisitCategory(price);
    var mkad = findMkadItem(visit);
    if (mkad) {
      setText(".js-hero-price", priceLabel(mkad));
      setText(".js-visit-price", formatRub(mkad));
      setText(".js-visit-service", mkad.service || "");
    }
    fillVisitOptions(visit);

    var tel = safeTel(site.phoneTel || site.phoneDisplay);
    bindPhones(tel, site.phoneDisplay || "");
    bindExternal(".js-tg", safeHttp(site.telegramUrl), site.telegramLabel || "Telegram");
    bindExternal(".js-wa", safeHttp(site.whatsappUrl), site.whatsappLabel || "WhatsApp");
    bindExternal(".js-vk", safeHttp(site.vkUrl), site.vkLabel || "ВКонтакте");

    var hero = document.querySelector(".js-hero-img");
    var image = site.heroImage || {};
    if (hero && image.src) {
      hero.src = image.src;
      hero.alt = image.alt || "";
      if (image.width) hero.width = image.width;
      if (image.height) hero.height = image.height;
    }

    var draft = document.getElementById("draft");
    if (draft) draft.hidden = !isDraft(site);

    var name = site.clinicName || "Название клиники";
    document.title = (site.heroTitle || "Врач приезжает на дом") + " — " + name;
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    var ogName = document.querySelector('meta[property="og:site_name"]');
    if (ogName) ogName.setAttribute("content", name);

    renderGallery(site.gallery || []);
    decorateGroups();
    setupReveal();
    syncHeaderHeight();
  }

  function setupReveal() {
    var nodes = document.querySelectorAll("[data-reveal], .price-block, .note, .shot");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n, i) {
      if (n.classList.contains("is-visible")) return;
      n.classList.add("reveal");
      n.style.transitionDelay = ((i % 4) * 70) + "ms";
      io.observe(n);
    });
  }

  function renderGroups(categories) {
    var root = document.getElementById("service-groups");
    if (!root) return;
    root.textContent = "";
    var used = {};

    function addGroup(title, text, cats) {
      if (!cats.length) return;
      var card = el("article", "group");
      card.appendChild(el("h3", null, title));
      if (text) card.appendChild(el("p", null, text));
      cats.forEach(function (entry) {
        var link = el("a");
        link.href = "#cat-" + entry.index;
        link.dataset.cat = String(entry.index);
        var n = countItems(entry.category);
        link.appendChild(el("span", "cat-name", entry.category.name));
        link.appendChild(el("span", "cat-count", n + " " + plural(n, "услуга", "услуги", "услуг")));
        link.addEventListener("click", function () {
          var select = document.getElementById("price-category");
          if (select) {
            select.value = String(entry.index);
            select.dispatchEvent(new Event("change"));
          }
        });
        card.appendChild(link);
        used[entry.index] = true;
      });
      root.appendChild(card);
    }

    GROUPS.forEach(function (group) {
      var cats = [];
      group.names.forEach(function (name) {
        categories.forEach(function (category, index) {
          if (category.name === name) cats.push({ category: category, index: index });
        });
      });
      addGroup(group.title, group.text, cats);
    });

    var rest = [];
    categories.forEach(function (category, index) {
      if (!used[index]) rest.push({ category: category, index: index });
    });
    addGroup("Другие разделы", "Эти разделы есть в прайсе и не попали в группы выше.", rest);
  }

  function renderPrice(price) {
    var categories = price.categories || [];
    var list = document.getElementById("price-list");
    var select = document.getElementById("price-category");
    var search = document.getElementById("price-search");
    var empty = document.getElementById("price-empty");
    var count = document.getElementById("price-count");
    if (!list || !select || !search) return;

    list.textContent = "";
    var total = 0;

    categories.forEach(function (category, index) {
      var block = el("section", "price-block");
      block.id = "cat-" + index;
      block.dataset.cat = String(index);
      block.appendChild(el("h3", null, category.name));

      var option = el("option", null, category.name);
      option.value = String(index);
      select.appendChild(option);

      function addItems(items, sub) {
        if (!items || !items.length) return;
        if (sub) block.appendChild(el("h4", "subhead", sub.name));
        var ul = el("ul", "price-list");
        items.forEach(function (item) {
          total += 1;
          var li = el("li", "price-item");
          var label = priceLabel(item);
          var blob = norm([category.name, sub && sub.name, item.service, label].filter(Boolean).join(" "));
          li.dataset.blob = blob;
          li.appendChild(el("span", "svc", item.service || ""));
          var cost = el("span", "cost", label);
          if (label === "по договорённости") cost.classList.add("is-ask");
          li.appendChild(cost);
          ul.appendChild(li);
        });
        block.appendChild(ul);
      }

      addItems(category.items || [], null);
      (category.subcategories || []).forEach(function (sub) {
        addItems(sub.items || [], sub);
      });
      list.appendChild(block);
    });

    function applyFilter() {
      var query = norm(search.value);
      var cat = select.value;
      var shown = 0;
      list.querySelectorAll(".price-block").forEach(function (block) {
        var catOk = !cat || block.dataset.cat === cat;
        var any = false;
        block.querySelectorAll(".price-item").forEach(function (row) {
          var ok = catOk && (!query || row.dataset.blob.indexOf(query) !== -1);
          row.classList.toggle("is-hidden", !ok);
          if (ok) {
            any = true;
            shown += 1;
          }
        });
        block.querySelectorAll(".price-list").forEach(function (ul) {
          var visible = ul.querySelector(".price-item:not(.is-hidden)");
          ul.classList.toggle("is-hidden", !visible);
          var prev = ul.previousElementSibling;
          if (prev && prev.classList.contains("subhead")) {
            prev.classList.toggle("is-hidden", !visible);
          }
        });
        block.classList.toggle("is-hidden", !any);
      });
      if (empty) empty.hidden = shown !== 0;
      if (count) {
        if (!query && !cat) {
          count.textContent = total + " " + plural(total, "позиция", "позиции", "позиций");
        } else {
          count.textContent = "Показано " + shown + " из " + total;
        }
      }
    }

    search.addEventListener("input", applyFilter);
    select.addEventListener("change", applyFilter);
    applyFilter();
    renderGroups(categories);
  }

  function renderNotes(notes) {
    var root = document.getElementById("notes-list");
    if (!root) return;
    root.textContent = "";
    (notes || []).forEach(function (note, index) {
      var text = String(note || "").trim();
      if (!text) return;
      root.appendChild(el("p", index === 0 ? "note note-lead" : "note", text));
    });
    if (!root.children.length) {
      root.appendChild(el("p", "loading", "В прайсе нет отдельных примечаний."));
    }
  }

  var galleryItems = [];
  var galleryIndex = 0;

  function renderGallery(items) {
    var root = document.getElementById("gallery");
    var dialog = document.getElementById("lightbox");
    var image = document.getElementById("lightbox-img");
    var caption = document.getElementById("lightbox-caption");
    if (!root || !dialog || !image) return;
    galleryItems = items;
    root.textContent = "";

    items.forEach(function (item, index) {
      var button = el("button", "shot");
      button.type = "button";
      button.setAttribute("aria-label", item.caption || item.alt || "Открыть фото");
      var img = el("img");
      img.src = item.src;
      img.alt = item.alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      if (item.width) img.width = item.width;
      if (item.height) img.height = item.height;
      button.appendChild(img);
      button.addEventListener("click", function () { openLightbox(index); });
      root.appendChild(button);
    });

    function show(index) {
      if (!galleryItems.length) return;
      galleryIndex = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[galleryIndex];
      image.src = item.src;
      image.alt = item.alt || "";
      if (caption) caption.textContent = item.caption || item.alt || "";
    }

    function openLightbox(index) {
      show(index);
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }

    document.getElementById("lightbox-close").addEventListener("click", function () {
      dialog.close();
    });
    document.getElementById("lightbox-prev").addEventListener("click", function () {
      show(galleryIndex - 1);
    });
    document.getElementById("lightbox-next").addEventListener("click", function () {
      show(galleryIndex + 1);
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  function showFatal(message) {
    var count = document.getElementById("price-count");
    var groups = document.getElementById("service-groups");
    var notes = document.getElementById("notes-list");
    var text = message || "Не удалось загрузить данные. Откройте сайт через локальный сервер или GitHub Pages и проверьте data/price.json и data/site.json.";
    [count, groups, notes].forEach(function (node) {
      if (node) node.textContent = text;
    });
  }

  ready(function () {
    document.querySelectorAll(".nav-mobile a").forEach(function (link) {
      link.addEventListener("click", function () {
        var details = link.closest("details");
        if (details) details.removeAttribute("open");
      });
    });
    window.addEventListener("resize", syncHeaderHeight);
    syncHeaderHeight();

    Promise.all([fetchJson("data/site.json"), fetchJson("data/price.json")])
      .then(function (pair) {
        var site = pair[0];
        var price = pair[1];
        renderPrice(price);
        renderNotes(price.notes || []);
        renderSite(site, price);
      })
      .catch(function (error) {
        console.error(error);
        showFatal();
      });
  });
})();
