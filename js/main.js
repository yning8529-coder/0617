/**
 * AURORA COFFEE - BRAND IMAGE WEBSITE LOGIC
 * Includes: Navbar sticky, Mobile Hamburg menu, Scroll Animations,
 * Product filter/search, News filter/search, Dynamic Article Modal,
 * Toast Notifications, Form Validation & Success Alert Modal.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Global Features
  initNavbar();
  initScrollAnimations();
  initCartMock();
  
  // Page-specific initializations based on page elements
  if (document.getElementById('product-search') || document.querySelector('.filter-tag[data-category]')) {
    initProductFilters();
  }
  
  if (document.getElementById('news-search') || document.querySelector('.news-card')) {
    initNewsSystem();
  }
  
  if (document.getElementById('contact-form')) {
    initContactForm();
  }
});

/* ==========================================================================
   1. NAVIGATION & NAVBAR LOGIC
   ========================================================================== */
function initNavbar() {
  const header = document.querySelector('header');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const body = document.body;

  // Sticky header on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('sticky');
    } else {
      header.classList.remove('sticky');
    }
  });

  // Mobile menu toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
      
      if (mobileMenu.classList.contains('open')) {
        body.style.overflow = 'hidden'; // Prevent page scroll when menu is open
      } else {
        body.style.overflow = '';
      }
    });

    // Close menu when clicking on a nav link
    const mobileLinks = mobileMenu.querySelectorAll('.nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        body.style.overflow = '';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        body.style.overflow = '';
      }
    });
  }

  // Highlight active page link based on filename
  const currentPath = window.location.pathname;
  const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === pageName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* ==========================================================================
   2. SCROLL ANIMATIONS (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollAnimations() {
  // General fade-in elements
  const animateElements = document.querySelectorAll('.animate-on-scroll');
  // Timeline items
  const timelineItems = document.querySelectorAll('.timeline-item');
  
  const animationOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  };

  const animationObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Stop observing once animated
      }
    });
  }, animationOptions);

  animateElements.forEach(el => animationObserver.observe(el));
  timelineItems.forEach(item => animationObserver.observe(item));
}

/* ==========================================================================
   3. CART MOCK & TOAST NOTIFICATION SYSTEM
   ========================================================================== */
let cartCountValue = 0;

function initCartMock() {
  const buyButtons = document.querySelectorAll('.btn-buy, .btn-add-cart');
  const cartCountEl = document.querySelector('.cart-count');
  
  buyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Update cart count
      cartCountValue++;
      if (cartCountEl) {
        cartCountEl.textContent = cartCountValue;
        cartCountEl.style.display = 'flex';
        
        // Pulse animation
        cartCountEl.classList.add('pulse');
        setTimeout(() => {
          cartCountEl.classList.remove('pulse');
        }, 300);
      }
      
      // Get product name for personalized Toast
      let productName = "商品";
      const productCard = btn.closest('.product-card');
      if (productCard) {
        const titleEl = productCard.querySelector('.product-title');
        if (titleEl) productName = titleEl.textContent;
      }
      
      showToast(`已成功將「${productName}」加入購物車！`);
    });
  });
}

// Function to generate and display a custom toast notification
function showToast(message) {
  // Create container if it doesn't exist
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  // Create Toast element
  const toast = document.createElement('div');
  toast.className = 'toast toast-success';
  toast.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22 4L12 14.01l-3-3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <div class="toast-message">${message}</div>
  `;

  container.appendChild(toast);

  // Trigger Reflow to animate
  setTimeout(() => {
    toast.classList.add('show');
  }, 50);

  // Auto remove after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3000);
}

/* ==========================================================================
   4. PRODUCTS FILTER & REAL-TIME SEARCH
   ========================================================================== */
function initProductFilters() {
  const searchInput = document.getElementById('product-search');
  const filterTags = document.querySelectorAll('.filter-tag[data-category]');
  const productCards = document.querySelectorAll('.product-card');
  const emptyState = document.getElementById('products-empty-state');
  
  let currentCategory = 'all';
  let searchQuery = '';

  // Filter tag clicks
  filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
      filterTags.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      currentCategory = tag.getAttribute('data-category');
      applyFilters();
    });
  });

  // Search input events
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      applyFilters();
    });
  }

  function applyFilters() {
    let matchCount = 0;

    productCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const title = card.querySelector('.product-title').textContent.toLowerCase();
      const description = card.querySelector('.product-description').textContent.toLowerCase();
      const origin = card.querySelector('.product-origin') ? card.querySelector('.product-origin').textContent.toLowerCase() : '';
      
      const matchesCategory = currentCategory === 'all' || category === currentCategory;
      const matchesSearch = title.includes(searchQuery) || description.includes(searchQuery) || origin.includes(searchQuery);

      if (matchesCategory && matchesSearch) {
        card.style.display = 'flex';
        // Add a micro-animation fade-in when showing
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
          card.style.transition = 'all var(--transition-normal)';
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        }, 10);
        matchCount++;
      } else {
        card.style.display = 'none';
      }
    });

    // Handle empty state
    if (emptyState) {
      if (matchCount === 0) {
        emptyState.style.display = 'block';
      } else {
        emptyState.style.display = 'none';
      }
    }
  }
}

/* ==========================================================================
   5. NEWS ARTICLES FILTER, SEARCH & DYNAMIC MODAL
   ========================================================================== */
const ARTICLE_DATA = {
  'news-1': {
    title: '新品上市：夏日限定冷萃豆登場',
    category: '新品上市',
    date: '2026-06-15',
    img: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=800',
    content: `
      <p>隨著夏日的腳步漸近，Aurora Coffee 隆重推出專為酷暑設計的「夏日限定冷萃咖啡豆」。這款精心調配的單品豆，特別精選自衣索比亞的西達摩（Sidama）高海拔產區，採用低溫慢焙工藝，旨在完美釋放咖啡中最純淨、最清涼的風味因子。</p>
      
      <h3>探索獨特焙度與風味曲線</h3>
      <p>我們的首席烘豆師經過數十次小樣烘焙測試，最終決定採用淺中度烘焙（Light-Medium Roast）。這種烘焙度能最大程度保留衣索比亞產區那如花蜜般的悠長香氣，以及令人愉悅的柑橘、藍莓般的水果酸甜，在低溫萃取的過程中更顯乾淨，不會產生澀口或厚重的焦苦味。</p>
      
      <blockquote>「冷萃咖啡是一場時間的魔法，我們希望這款限定豆能在炎炎夏日中，為您帶來如同晨光拂面般的清脆感受。」—— 首席烘豆師 Ethan</blockquote>

      <h3>居家冷萃黃金指南</h3>
      <p>想要在家做出完美的冷萃咖啡嗎？Aurora Coffee 團隊推薦以下黃金參數：</p>
      <p>1. <strong>粉水比：</strong> 建議使用 1:12 的比例（例如 50 克咖啡粉搭配 600 毫升冷水）。</p>
      <p>2. <strong>研磨度：</strong> 粗研磨（類似粗海鹽顆粒），避免咖啡過度萃取導致渾濁或苦澀。</p>
      <p>3. <strong>低溫靜置：</strong> 將粉水混合後密封放入冰箱冷藏室，靜置 14 - 16 小時。取出後以濾紙過濾掉粉渣，即可享用一杯香氣迷人、口感滑順的冷萃黑咖啡。</p>
      <p>即日起，夏日限定冷萃豆已於門市及官網同步上架，活動期間購入兩包即享 9 折優惠，並加贈專用冷萃過濾袋乙組。讓 Aurora Coffee 陪伴您度過每一個芬芳清涼的夏日午後。</p>
    `
  },
  'news-2': {
    title: '咖啡知識：了解日曬與水洗處理法的差異',
    category: '咖啡知識',
    date: '2026-06-10',
    img: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&q=80&w=800',
    content: `
      <p>當您漫步於 Aurora Coffee 的櫃檯前，或瀏覽我們的包裝袋時，常會看見「日曬（Natural）」或「水洗（Washed）」這兩個詞彙。這可不是指洗咖啡豆的方式，而是指咖啡漿果從樹上採收後，如何剝離果皮、果肉並取出其中咖啡生豆的「後處理工藝」。</p>
      
      <h3>日曬處理法（Natural Processing）：狂野的果香交響樂</h3>
      <p>這是最古老的咖啡處理法。將採收後的紅透漿果直接鋪在陽光底下的非洲高架棚上進行乾燥。在數週的曝曬過程中，生豆會充分吸收果肉與果皮中的果糖成分。</p>
      <p><strong>風味特徵：</strong> 日曬豆通常擁有極其飽滿、醇厚的口感（Body），帶有強烈的成熟水果香氣（如藍莓、草莓、百香果），甚至帶有微醺的酒香，酸度通常較為溫和、甜感豐富。</p>

      <h3>水洗處理法（Washed Processing）：純淨透亮的風土詩篇</h3>
      <p>水洗處理法在現代極受歡迎，特別是高品質的精品單品豆。採收後的咖啡果實會先被剝除果皮與大部分果肉，接著送入發酵槽中，利用微生物分解生豆外層的黏質層，最後用大量清水將殘餘黏質沖洗乾淨，只留下乾淨的內果皮包覆生豆，再進行日曬乾燥。</p>
      <p><strong>風味特徵：</strong> 水洗豆以其「乾淨度（Cleanliness）」聞名。它的花香更為精緻分明，酸度明亮透徹（如檸檬、青蘋果），能最真實且無修飾地呈現該產區的土壤與微氣候特徵。</p>

      <blockquote>「如果說日曬豆是醇厚熱情的烈酒，那麼水洗豆就是一杯透亮純淨的清泉，各自訴說著風土的美好。」</blockquote>
      
      <p>下一次挑選咖啡豆時，不妨同時選擇一款日曬和一款水洗的衣索比亞耶加雪菲。沖煮後進行對比，您會驚訝地發現相同的莊園竟能孕育出截然不同的風味奇蹟！</p>
    `
  },
  'news-3': {
    title: '沖泡技巧：手沖咖啡黃金比例指南',
    category: '沖泡技巧',
    date: '2026-06-05',
    img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800',
    content: `
      <p>手沖咖啡（Pour Over）最迷人之處，在於能將沖煮主導權交回自己手中。透過控制水流、溫度與速度，親自喚醒沉睡在豆子中的香氣。然而，如何穩定沖煮出一杯平衡、不苦也不酸澀的美味咖啡？這就需要掌握核心的「黃金比例與參數」。</p>
      
      <h3>參數一：粉水比（1:15 的黃金起點）</h3>
      <p>這是最基礎也最關鍵的物理規律。1:15 代表「1公克的咖啡粉搭配15公克的水」。若您打算沖煮一杯 300ml 的咖啡，那麼需要準備約 20g 的咖啡粉。初學者建議從 1:15 開始嘗試，若覺得口味偏重，可調整為 1:16；若想更濃郁，則可縮短為 1:14。</p>

      <h3>參數二：水溫（90°C - 92°C）</h3>
      <p>水溫是影響萃取效率的油門。太高溫的水（如 95°C 以上）容易將咖啡中的焦苦、雜味過度萃取出來；水溫太低（85°C 以下）則會導致萃取不足，使咖啡喝起來只有尖銳的死酸。對於中淺烘焙的咖啡，建議使用 91°C - 93°C；對於偏深焙的豆子，建議降溫至 88°C - 90°C。</p>

      <blockquote>「咖啡豆磨碎後，最佳風味的半衰期只有幾分鐘。請務必在沖煮前再將豆子磨碎，這才是保留花香的終極秘密。」</blockquote>

      <h3>三段式手沖手法步驟</h3>
      <p>1. <strong>悶蒸（Blooming）：</strong> 注入 40g 水（粉重的2倍），確認所有咖啡粉皆被浸濕。靜置 30 - 40 秒。此時咖啡粉會像麵包般膨脹，並排出二氧化碳，這能為後續的風味萃取打開通道。</p>
      <p>2. <strong>第一段注水：</strong> 從中心向外繞圈注入 140g 水，柔和地翻滾粉床，將明亮的果酸與花香帶出。此時累計注水量達 180g。</p>
      <p>3. <strong>第二段注水：</strong> 待水位下降至粉床快露出時，緩緩注入最後的 120g 水。此時累計水量達 300g。當水全部滴下後，立即移除濾杯，避免最後的苦澀雜質滴入壺中。</p>
      <p>現在，端起杯子輕輕搖晃，讓咖啡與空氣接觸，享受這杯親自手沖、帶有飽滿層次感的 Aurora 精品咖啡吧！</p>
    `
  },
  'news-4': {
    title: '品牌活動：Aurora Coffee 咖啡拉花大師分享會',
    category: '品牌活動',
    date: '2026-05-28',
    img: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=800',
    content: `
      <p>當一杯熱騰騰的拿鐵咖啡端上桌，上面浮現出精緻優雅的葉子、愛心或是振翅欲飛的白天鵝，是否總讓您在入口前驚嘆不已？拉花（Latte Art）不僅是咖啡師的炫技，更是融合了牛奶溫度、奶泡密度與咖啡油脂的液體藝術。</p>
      
      <h3>特邀世界級拉花冠軍親臨指導</h3>
      <p>Aurora Coffee 將於下個月底，在我們的旗艦體驗門市舉辦「咖啡拉花大師分享會」。我們非常榮幸邀請到了曾榮獲世界拉花大賽（WLAC）季軍的知名咖啡師 Marcus Tseng，親臨現場分享他多年的拉花心得與獨門控流技巧。</p>
      
      <p>在這次分享會中，Marcus 將現場展示從經典圖案「樹葉（Rosetta）」、「鬱金香（Tulip）」到極具挑戰性的「自由拉花圖案」，詳細拆解奶泡打發的科學原理、融合的力道，以及倒奶時的手腕擺動頻率。</p>

      <blockquote>「美麗的拉花建立在完美的奶泡之上。這是一場溫度、角度與速度的華麗雙人舞。」—— 嘉賓咖啡師 Marcus</blockquote>

      <h3>會員專屬 VIP 動手實作環節</h3>
      <p>除了視覺上的震撼饗宴，本次分享會特別保留了 15 位 VIP 席位。VIP 成員將能在 Aurora 高級咖啡師的 1 對 1 輔助下，使用我們店內的精品咖啡機親自操作：</p>
      <p>1. 學習打出如絲綢般綿密、無明顯氣泡的微奶泡（Microfoam）。</p>
      <p>2. 掌握鋼杯鋼嘴的對中、抬高與融合手勢。</p>
      <p>3. 實作推葉子與收線動作，踏出您成為居家咖啡拉花達人的第一步。</p>
      <p>分享會報名將於 6 月 1 日於官方 App 開放，一般入場門票免費（限額 50 名，需提前預約），VIP 實作席次將優先對「Aurora 金星會員」開放扣點兌換。現場還備有精緻午茶點心，歡迎喜愛咖啡美學的您一同來交流！</p>
    `
  },
  'news-5': {
    title: '產地故事：尋訪衣索比亞契作莊園',
    category: '產地故事',
    date: '2026-05-20',
    img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=800',
    content: `
      <p>對 Aurora Coffee 來說，一杯卓越咖啡的起點，不在於烘豆機，也不在於沖煮器，而是遠在萬里之外、孕育出紅色成熟漿果的土壤與莊園。為了實踐「產地溯源與直接貿易」的理念，我們的創辦人與生豆採購團隊，每年都會踏上尋豆之旅，親自走訪世界各地的咖啡合作社。</p>
      
      <h3>深入咖啡的發源地：耶加雪菲產區</h3>
      <p>這趟旅程，我們來到了位於衣索比亞南部的耶加雪菲（Yirgacheffe）。這裡海拔高達 1,900 - 2,200 公尺，擁有肥沃的火山土壤與豐富的遮陰樹。在高溫差與充足霧氣的滋養下，咖啡果實成熟得非常緩慢，但也因此累積了無與倫比的糖分與花果香氣。</p>
      
      <p>我們拜訪了長期合作的阿貝貝（Abebe）家族莊園。阿貝貝先生熱情地帶領我們走進咖啡林，指著紅得發亮的「紅櫻桃」果實解釋，唯有完全手工採摘、且熟度剛好的紅色漿果，才能進入後續的發酵。這種手工篩選耗時耗力，卻是精品咖啡不可妥協的門檻。</p>

      <blockquote>「我們支付比公平貿易標準高出 30% 的契作價格。因為我們深信，唯有讓農民獲得體面的回報，精品咖啡的美好生態才能永續循環。」—— 創辦人 Chloe</blockquote>

      <h3>直接貿易帶來的永續改變</h3>
      <p>在 Aurora Coffee，我們提倡「Direct Trade（直接貿易）」，這不僅是一張張精美的認證標章，更是實實在在的生活改善。透過直接跟阿貝貝莊園契作，我們免去了中間商的層層盤剝。今年，我們共同撥款建立了一座乾淨的集水井，解決了當地莊園社區 50 戶家庭長年缺乏飲用水的困境，同時協助優化了當地的污水過濾系統，避免咖啡發酵水污染當地河流。</p>
      <p>當您品嚐這杯帶有檸檬草與茉莉花香的「衣索比亞耶加雪菲」時，您不僅是在享受一杯頂級咖啡，更是默默支持著在非洲高地辛勤耕耘的農民們，讓這片美好的土地能生生不息。</p>
    `
  },
  'news-6': {
    title: '會員優惠：綠色環保日，攜帶環保杯享85折',
    category: '會員優惠',
    date: '2026-05-12',
    img: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
    content: `
      <p>在 Aurora Coffee 的品牌哲學中，除了帶給顧客極致的風味體驗，「永續（Sustainability）」是我們刻入骨髓的品牌責任。全球每天消耗數億個一次性紙杯，即便它們是由紙製造，內側的塑膠淋膜依然給環境帶來巨大的降解負擔。</p>
      
      <h3>攜手同行：我們的減塑承諾</h3>
      <p>為了鼓勵每位咖啡愛好者在日常中實踐環保，Aurora Coffee 特別宣布將每週三訂為「Aurora 綠色環保日」。只要您攜帶任何可重複使用的環保杯（不限品牌，保溫杯、梅森罐、隨行杯皆可）至全台門市購買任意現作飲品，即可享受 <strong>85折的綠色優惠</strong>！</p>
      
      <p>不僅如此，針對喜歡回家自己沖煮的顧客，若您攜帶我們原裝的咖啡豆夾鏈袋回到門市「裸包回裝」續購咖啡豆，我們也將提供每包 <strong>NT$ 50 的直接折扣</strong>，從源頭減少包裝袋的消耗。</p>

      <blockquote>「綠色永續不是一種口號，而是由無數個日常的小習慣累積而成的改變。謝謝您與我們一起愛護地球。」</blockquote>

      <h3>小行動，大改變</h3>
      <p>我們的綠色環保計畫目標是在 2026 年底前，將門市的一次性紙杯使用量降低 50%。我們也已經在全台門市全面改用由「竹纖維」製成的可自然降解吸管，以及不含塑料成分的紙質杯蓋。</p>
      <p>地球用百萬年的時間孕育了咖啡這份美妙的禮物，而我們只花幾秒鐘丟棄一個紙杯。下週三，出門前別忘了順手拿起您的隨行杯，來 Aurora 享受一杯帶有環保暖意的美味拿鐵，用行動守護我們共同的大地！</p>
    `
  }
};

function initNewsSystem() {
  const searchInput = document.getElementById('news-search');
  const filterTags = document.querySelectorAll('.filter-tag[data-category]');
  const newsCards = document.querySelectorAll('.news-card');
  const emptyState = document.getElementById('news-empty-state');
  
  // Modal Elements
  const modalOverlay = document.querySelector('.modal-overlay');
  const modalContainer = document.querySelector('.modal-container');
  const modalCloseBtn = document.querySelector('.modal-close-btn');
  const modalHeroImg = document.querySelector('.modal-hero-image');
  const modalCategory = document.querySelector('.modal-category');
  const modalDate = document.querySelector('.modal-date');
  const modalTitle = document.querySelector('.modal-title');
  const modalContentRich = document.querySelector('.modal-content-rich');
  
  let currentCategory = 'all';
  let searchQuery = '';

  // 1. FILTER & SEARCH LOGIC
  if (filterTags.length > 0) {
    filterTags.forEach(tag => {
      tag.addEventListener('click', () => {
        filterTags.forEach(t => t.classList.remove('active'));
        tag.classList.add('active');
        currentCategory = tag.getAttribute('data-category');
        applyNewsFilters();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      applyNewsFilters();
    });
  }

  function applyNewsFilters() {
    let matchCount = 0;

    newsCards.forEach(card => {
      const category = card.getAttribute('data-category');
      const title = card.querySelector('.news-title').textContent.toLowerCase();
      const summary = card.querySelector('.news-summary').textContent.toLowerCase();
      
      const matchesCategory = currentCategory === 'all' || category === currentCategory;
      const matchesSearch = title.includes(searchQuery) || summary.includes(searchQuery);

      if (matchesCategory && matchesSearch) {
        card.style.display = 'flex';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
          card.style.transition = 'all var(--transition-normal)';
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        }, 10);
        matchCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (emptyState) {
      if (matchCount === 0) {
        emptyState.style.display = 'block';
      } else {
        emptyState.style.display = 'none';
      }
    }
  }

  // 2. MODAL CONTROLS
  newsCards.forEach(card => {
    card.addEventListener('click', () => {
      const articleId = card.getAttribute('data-id');
      const article = ARTICLE_DATA[articleId];
      
      if (article && modalOverlay) {
        // Populate modal data
        if (modalHeroImg) modalHeroImg.src = article.img;
        if (modalHeroImg) modalHeroImg.alt = article.title;
        if (modalCategory) modalCategory.textContent = article.category;
        if (modalDate) modalDate.textContent = article.date;
        if (modalTitle) modalTitle.textContent = article.title;
        if (modalContentRich) modalContentRich.innerHTML = article.content;
        
        // Open Modal
        modalOverlay.classList.add('open');
        document.body.style.overflow = 'hidden'; // Block body scrolling
      }
    });
  });

  // Close modal functions
  const closeModal = () => {
    if (modalOverlay) {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = ''; // Restore body scrolling
    }
  };

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      // Close only if clicking the overlay container itself, not the modal content card
      if (e.target === modalOverlay) {
        closeModal();
      }
    });
  }

  // Close with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });

  // Check URL query parameters to open modal on load (for links from Home page)
  const urlParams = new URLSearchParams(window.location.search);
  const articleIdParam = urlParams.get('id');
  if (articleIdParam && ARTICLE_DATA[articleIdParam] && modalOverlay) {
    const article = ARTICLE_DATA[articleIdParam];
    if (modalHeroImg) modalHeroImg.src = article.img;
    if (modalHeroImg) modalHeroImg.alt = article.title;
    if (modalCategory) modalCategory.textContent = article.category;
    if (modalDate) modalDate.textContent = article.date;
    if (modalTitle) modalTitle.textContent = article.title;
    if (modalContentRich) modalContentRich.innerHTML = article.content;
    
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

/* ==========================================================================
   6. CONTACT FORM VALIDATION & CUSTOM SUCCESS MODAL
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const alertOverlay = document.getElementById('alert-success-modal');
  const alertCloseBtn = document.getElementById('alert-close-btn');

  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('form-name'),
      validate: (val) => val.trim().length >= 2,
      errorMsg: '請輸入正確的姓名（至少 2 個字）'
    },
    email: {
      input: document.getElementById('form-email'),
      validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
      errorMsg: '請輸入有效的 Email 地址'
    },
    phone: {
      input: document.getElementById('form-phone'),
      validate: (val) => {
        const clean = val.replace(/[-\s]/g, '');
        return clean.length >= 8 && /^[0-9]+$/.test(clean);
      },
      errorMsg: '請輸入正確的電話號碼（至少 8 碼數字）'
    },
    message: {
      input: document.getElementById('form-message'),
      validate: (val) => val.trim().length >= 5,
      errorMsg: '請輸入您的留言訊息內容（至少 5 個字）'
    }
  };

  // Setup real-time input validation (removing invalid states when user types correctly)
  Object.keys(fields).forEach(key => {
    const field = fields[key];
    if (field.input) {
      field.input.addEventListener('input', () => {
        const group = field.input.closest('.form-group');
        if (field.validate(field.input.value)) {
          if (group) group.classList.remove('invalid');
        }
      });
    }
  });

  // Handle Form Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isAllValid = true;

    // Check all fields
    Object.keys(fields).forEach(key => {
      const field = fields[key];
      if (field.input) {
        const val = field.input.value;
        const isValid = field.validate(val);
        const group = field.input.closest('.form-group');
        
        if (!isValid) {
          isAllValid = false;
          if (group) group.classList.add('invalid');
        } else {
          if (group) group.classList.remove('invalid');
        }
      }
    });

    if (isAllValid) {
      // Simulate form submission success
      showSuccessModal();
      form.reset(); // Clear form inputs
    }
  });

  function showSuccessModal() {
    if (alertOverlay) {
      alertOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeSuccessModal() {
    if (alertOverlay) {
      alertOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  if (alertCloseBtn) {
    alertCloseBtn.addEventListener('click', closeSuccessModal);
  }

  if (alertOverlay) {
    alertOverlay.addEventListener('click', (e) => {
      if (e.target === alertOverlay) {
        closeSuccessModal();
      }
    });
  }
}
