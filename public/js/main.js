$(function () {
  var $nav = $('#main-nav');
  var $toggle = $('#nav-toggle');
  var $breaking = $('#breaking');
  var $breakingText = $('#breaking-text');
  var $date = $('#today-date');

  // Arabic today's date
  try {
    var now = new Date();
    var formatted = new Intl.DateTimeFormat('ar', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(now);
    $date.text(formatted).attr('datetime', now.toISOString());
  } catch (e) {
    $date.hide();
  }

  // Mobile nav
  $toggle.on('click', function () {
    var open = !$nav.hasClass('open');
    $nav.toggleClass('open', open);
    $toggle.attr('aria-expanded', open ? 'true' : 'false');
  });

  // Breaking news ticker from first hero / grid item
  var firstTitle =
    $('.hero-copy h1 a').first().text().trim() ||
    $('.news-card-title a').first().text().trim();

  if (firstTitle) {
    $breakingText.text(firstTitle);
    $breaking.prop('hidden', false);
  }

  // Smooth back to top
  $('#back-top').on('click', function (e) {
    e.preventDefault();
    $('html, body').animate({ scrollTop: 0 }, 400);
  });

  // Copy share link
  function showToast(message) {
    var $toast = $('.toast');
    if (!$toast.length) {
      $toast = $('<div class="toast" role="status"></div>').appendTo('body');
    }
    $toast.text(message).addClass('show');
    setTimeout(function () {
      $toast.removeClass('show');
    }, 2200);
  }

  $(document).on('click', '[data-share="copy"]', function () {
    var url = $(this).data('url') || window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('تم نسخ الرابط');
      });
    } else {
      var $temp = $('<input>').val(url).appendTo('body').select();
      document.execCommand('copy');
      $temp.remove();
      showToast('تم نسخ الرابط');
    }
  });

  // Load more via API
  $('#load-more').on('click', function () {
    var $btn = $(this);
    var offset = Number($btn.data('offset')) || 0;
    $btn.prop('disabled', true).text('جاري التحميل...');

    $.getJSON('/api/news', { limit: 9, offset: offset })
      .done(function (res) {
        if (!res.items || !res.items.length) {
          $btn.text('لا مزيد من الأخبار');
          return;
        }

        res.items.forEach(function (item) {
          var card =
            '<article class="news-card fade-in">' +
            '<a href="' + item.url + '" class="news-card-media">' +
            '<img src="' + item.image + '" alt="' + $('<div>').text(item.title).html() + '" loading="lazy" width="640" height="360" onerror="this.src=\'/images/placeholder.svg\'">' +
            '</a>' +
            '<div class="news-card-body">' +
            '<div class="meta">' +
            '<a class="badge" href="/category/' + item.category + '">' + item.categoryName + '</a>' +
            '</div>' +
            '<h3 class="news-card-title"><a href="' + item.url + '">' + $('<div>').text(item.title).html() + '</a></h3>' +
            '<p class="news-card-source">' + $('<div>').text(item.siteName || '').html() + '</p>' +
            '</div></article>';
          $('#news-grid').append(card);
        });

        $btn.data('offset', offset + res.items.length);
        $btn.prop('disabled', false).text('تحميل المزيد');

        if (res.items.length < 9) {
          $btn.text('تم عرض كل الأخبار').prop('disabled', true);
        }
      })
      .fail(function () {
        $btn.prop('disabled', false).text('تعذر التحميل — حاول مجدداً');
      });
  });

  // Subtle reveal on scroll
  function revealCards() {
    $('.news-card').each(function () {
      var top = this.getBoundingClientRect().top;
      if (top < window.innerHeight - 40) {
        $(this).addClass('is-visible');
      }
    });
  }

  $(window).on('scroll resize', revealCards);
  revealCards();
});
