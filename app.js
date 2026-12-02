(() => {
  'use strict';

  const STORAGE_PROFILE_KEY = 'zfs_member_profile_v1';
  const STORAGE_LOGS_KEY = 'zfs_workout_logs_v1';
  const STORAGE_ANTHRO_KEY = 'zfs_anthropometry_v1';
  const STORAGE_LAST_SEEN_POST_KEY = 'zfs_last_seen_community_v1';
  const STORAGE_ADMIN_SESSION_KEY = 'zfs_admin_session_v1';
  const STORAGE_GEO_CONFIG_KEY = 'zfs_geo_config_v1';
  const ADMIN_PIN_CODE = '2912';

  // URL activa de Google Apps Script (Zona Fitness Sur)
  const GOOGLE_SHEETS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyTZd7xl5SEPl49kLGx0X_LYcqv26ALpSIHutC2eLtLg_DAGuqtmIiWRitpxGcUHFgQyA/exec';

  // Avisos por defecto (se reemplazan automáticamente por tu pestaña "Comunidad" en Google Sheets al conectarla)
  const DEFAULT_COMMUNITY_POSTS = [
    {
      id: 'default_1',
      date: 'Aviso oficial',
      title: 'BIENVENIDOS A COMUNIDAD ZONA FITNESS SUR',
      message: 'Aquí recibirás comunicados del gimnasio, horarios de feriados, mantenimiento y novedades para todos los miembros registrados.'
    },
    {
      id: 'default_2',
      date: 'Horarios',
      title: 'HORARIO DEL MES Y DÍA 25',
      message: 'Trabajamos todo el mes con normalidad de lunes a sábado. Únicamente el feriado del día 25 permaneceremos cerrados.'
    }
  ];

  const DAY_SHORT = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
  const DAY_FULL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MONTHS_FULL = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Días feriados de Zona Fitness Sur (formato "MM-DD" para que apliquen cada año o "YYYY-MM-DD")
  const ZFS_HOLIDAYS = [
    { md: '01-01', title: 'Año Nuevo', note: 'Cerrado por feriado nacional.' },
    { md: '05-01', title: 'Día del Trabajador', note: 'Cerrado por feriado.' },
    { md: '12-25', title: 'Navidad (25 de diciembre)', note: 'Cerrado — retomamos el 26 con normalidad.' }
  ];

  const ICONS = {
    legs: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v7l3 5v6"/><path d="M17 3v7l-3 5v6"/><path d="M5 10h14"/></svg>`,
    chest: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9c0-2.5 3-4 8-4s8 1.5 8 4v4c0 3-3 5-8 5s-8-2-8-5V9z"/><path d="M12 5v13"/></svg>`,
    back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5l6 4 6-4"/><path d="M12 9v11"/><path d="M7 13l5 3 5-3"/></svg>`,
    shoulders: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3"/><path d="M4 18a8 8 0 0 1 16 0"/></svg>`,
    biceps: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18h8a4 4 0 0 0 4-4v-3a3 3 0 0 0-3-3h-2l-2-3-4 2 2 5H7a3 3 0 0 0 0 6z"/></svg>`,
    triceps: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 18H9a4 4 0 0 1-4-4v-3a3 3 0 0 1 3-3h2l2-3 4 2-2 5h3a3 3 0 0 1 0 6z"/></svg>`,
    abs: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="16" rx="3"/><path d="M12 4v16"/><path d="M6 9.5h12"/><path d="M6 14.5h12"/></svg>`,
    cardio: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`
  };

  // Consejos diarios que rotan según el día de la semana (0=Dom .. 6=Sáb)
  const DAILY_TIPS = [
    {
      day: 'Domingo',
      title: 'RECUPERA PARA CRECER',
      body: 'El músculo crece cuando descansas, no solo cuando levantas peso. Aprovecha el domingo para dormir bien, hidratarte y estirar suavemente.'
    },
    {
      day: 'Lunes',
      title: 'CALIENTA 8 MINUTOS ANTES DE CARGAR',
      body: 'Dedica los primeros minutos a movilidad articular y 1 o 2 series de aproximación con poco peso. Proteges tus articulaciones y rindes mucho más.'
    },
    {
      day: 'Martes',
      title: 'CONTROLA LA BAJADA EN CADA REPETICIÓN',
      body: 'Bajar el peso de forma controlada (2 a 3 segundos) genera mejor estímulo muscular que mover cargas pesadas con impulso.'
    },
    {
      day: 'Miércoles',
      title: 'HIDRÁTATE ANTES, DURANTE Y DESPUÉS',
      body: 'Basta una ligera deshidratación para perder fuerza y enfoque. Toma sorbos pequeños de agua entre series usando tu cronómetro de descanso.'
    },
    {
      day: 'Jueves',
      title: 'RESPETA TUS TIEMPOS DE DESCANSO',
      body: 'En ejercicios pesados (sentadilla, press, remo) descansa entre 90 segundos y 2 minutos; en ejercicios de aislamiento, 45 a 60 segundos son ideales.'
    },
    {
      day: 'Viernes',
      title: 'PRIORIZA LA TÉCNICA SOBRE EL EGO',
      body: 'Un rango de movimiento completo y limpio vale más que sumar discos de más. Si notas dolor agudo en una articulación, detente y consulta a tu coach.'
    },
    {
      day: 'Sábado',
      title: 'CONSTANCIA SUPERA A PERFECCIÓN',
      body: 'Entrenar 3 a 5 días cada semana de forma sostenida transforma tu cuerpo mucho más que una semana intensa seguida de abandono. ¡Revisa tu Resumen!'
    }
  ];

  const GENERAL_TIPS = [
    {
      category: 'Nutrición e hidratación',
      title: 'PROTEÍNA DESPUÉS DE ENTRENAR',
      text: 'Incluye una buena fuente de proteína en tus comidas del día (huevos, pollo, pescado, carne o legumbres) para reparar las fibras musculares.'
    },
    {
      category: 'Técnica y respiración',
      title: 'EXHALA EN EL ESFUERZO',
      text: 'Inhala al preparar o bajar la carga y exhala al empujar o jalar. Mantén el abdomen firme para proteger tu espalda baja.'
    },
    {
      category: 'Descanso y sueño',
      title: 'DUERME ENTRE 7 Y 8 HORAS',
      text: 'Dormir poco reduce tu energía, frena la recuperación y aumenta el riesgo de lesiones. Tu descanso es parte del entrenamiento.'
    },
    {
      category: 'Progreso',
      title: 'REGISTRA TU SEMANA SIN FALLAR',
      text: 'Llevar tu historial en la app te permite ver qué grupos musculares trabajaste y evitar entrenar el mismo músculo dos días seguidos sin recuperarlo.'
    }
  ];

  const GROUP_SMART_TIPS = {
    'piernas-gluteos': 'Hoy trabajaste tren inferior: mantén las rodillas alineadas con la punta de los pies y descansa 90s–2min en ejercicios pesados.',
    pecho: 'Hoy entrenaste pecho: retrae tus escápulas contra el banco para proteger los hombros y sentir mejor el trabajo pectoral.',
    espalda: 'Hoy entrenaste espalda: inicia cada jalón o remo llevando los codos hacia atrás, no tirando solo con los brazos.',
    hombros: 'Hoy entrenaste hombros: evita balancear la espalda en las elevaciones laterales; usa un peso que controles al 100%.',
    biceps: 'Hoy entrenaste bíceps: mantén los codos pegados al torso y controla la bajada para sacarle el máximo provecho a cada serie.',
    triceps: 'Hoy entrenaste tríceps: bloquea los codos en su lugar durante las extensiones en polea para aislar bien el músculo.',
    abdomen: 'Hoy entrenaste abdomen: enfócate en contraer y exhalar en cada repetición, sin jalar el cuello con las manos.',
    cardio: 'Hoy sumaste cardio: mantén un ritmo constante y estira pantorrillas e isquiotibiales al terminar.'
  };

  // =========================================================
  // ESTADO DE LA APLICACIÓN
  // =========================================================
  const state = {
    profile: loadJSON(STORAGE_PROFILE_KEY, null),
    isAdmin: loadJSON(STORAGE_ADMIN_SESSION_KEY, false),
    adminTab: 'clients',
    adminData: { clients: [], recentLogs: [] },
    adminSearch: '',
    geoConfig: loadJSON(STORAGE_GEO_CONFIG_KEY, {
      geoEnabled: false,
      geoLat: null,
      geoLng: null,
      geoRadiusM: 180
    }),
    logs: loadJSON(STORAGE_LOGS_KEY, {}),
    anthropometry: loadJSON(STORAGE_ANTHRO_KEY, []),
    activeTab: 'train', // 'train' | 'summary' | 'metrics' | 'timer' | 'tips' | 'holidays'
    weekOffset: 0,
    selectedDayIndex: getDefaultDayIndex(),
    draft: {},
    isDirty: false,
    openCards: new Set(['piernas-gluteos']),
    searchQuery: '',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth()
  };

  // Estado del cronómetro / temporizador
  const RING_CIRCUMFERENCE = 2 * Math.PI * 96; // 603.19
  const timerState = {
    mode: 'rest', // 'rest' | 'custom'
    presetSeconds: 60,
    customSeconds: 60,
    remainingMs: 60000,
    running: false,
    lastTick: 0,
    intervalId: null
  };

  let deferredInstallPrompt = null;

  // =========================================================
  // UTILIDADES DE FECHAS (LUNES A SÁBADO)
  // =========================================================
  function getDefaultDayIndex() {
    const jsDay = new Date().getDay();
    if (jsDay === 0) return 5;
    return jsDay - 1;
  }

  function getMondayOfWeek(weekOffset = 0) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const jsDay = d.getDay();
    const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
    d.setDate(d.getDate() + diffToMonday + weekOffset * 7);
    return d;
  }

  function getWeekDays(weekOffset = 0) {
    const monday = getMondayOfWeek(weekOffset);
    return Array.from({ length: 6 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      return {
        index: i,
        short: DAY_SHORT[i],
        full: DAY_FULL[i],
        dayNum: date.getDate(),
        monthShort: MONTHS_SHORT[date.getMonth()],
        key: formatDateKey(date)
      };
    });
  }

  function formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getSelectedDayObj() {
    return getWeekDays(state.weekOffset)[state.selectedDayIndex];
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  // Opciones de peso (kg de 1 en 1) y de tiempo (min) para la rueda/selector
  const WEIGHT_OPTIONS = Array.from({ length: 251 }, (_, i) => i);

  const TIME_OPTIONS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90, 120];
  const SETS_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 8, 10];
  const REPS_OPTIONS = [0, 4, 6, 8, 10, 12, 15, 20, 25, 30];

  function getGroupUnit(groupId) {
    const group = window.ZFS_CATALOG.find((g) => g.id === groupId);
    return (group && group.unit) || 'kg';
  }

  function getOptionsForUnit(unit) {
    return unit === 'min' ? TIME_OPTIONS : WEIGHT_OPTIONS;
  }

  function normalizeEntry(item) {
    if (typeof item === 'string') return { name: item, value: 0, unit: 'kg', sets: 0, reps: 0 };
    if (item && typeof item === 'object') {
      const val = item.value !== undefined ? Number(item.value || 0) : Number(item.kg || 0);
      return {
        name: String(item.name || ''),
        value: val,
        unit: item.unit || 'kg',
        sets: Number(item.sets || 0),
        reps: Number(item.reps || 0)
      };
    }
    return { name: '', value: 0, unit: 'kg', sets: 0, reps: 0 };
  }

  function formatExerciseWithMetric(item, fallbackUnit = 'kg') {
    const entry = normalizeEntry(item);
    const unit = entry.unit || fallbackUnit;
    const details = [];
    if (unit !== 'min' && (entry.sets > 0 || entry.reps > 0)) {
      if (entry.sets > 0 && entry.reps > 0) details.push(`${entry.sets}×${entry.reps}`);
      else if (entry.sets > 0) details.push(`${entry.sets} ser`);
      else details.push(`${entry.reps} rep`);
    }
    if (entry.value > 0) details.push(`${entry.value} ${unit}`);
    return details.length > 0 ? `${entry.name} (${details.join(' · ')})` : entry.name;
  }

  function cloneLog(dayLog) {
    const out = {};
    if (!dayLog) return out;
    for (const [groupId, list] of Object.entries(dayLog)) {
      if (Array.isArray(list) && list.length > 0) {
        out[groupId] = list.map(normalizeEntry);
      }
    }
    return out;
  }

  function countLogExercises(dayLog) {
    if (!dayLog) return 0;
    return Object.values(dayLog).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
  }

  function loadDraftForSelectedDay() {
    const dayObj = getSelectedDayObj();
    state.draft = cloneLog(state.logs[dayObj.key]);
    state.isDirty = false;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================
  // REFERENCIAS DOM
  // =========================================================
  const els = {
    onboarding: document.getElementById('onboarding-screen'),
    adminScreen: document.getElementById('admin-screen'),
    workspace: document.getElementById('app-workspace'),
    btnInstallPwa: document.getElementById('btn-install-pwa'),
    registerForm: document.getElementById('register-form'),
    inputName: document.getElementById('input-name'),
    inputPhone: document.getElementById('input-phone'),
    registerError: document.getElementById('register-error'),
    headerUserName: document.getElementById('header-user-name'),

    // Admin
    modalAdminPin: document.getElementById('modal-admin-pin'),
    adminPinForm: document.getElementById('admin-pin-form'),
    inputAdminPin: document.getElementById('input-admin-pin'),
    adminPinError: document.getElementById('admin-pin-error'),
    btnAdminRefresh: document.getElementById('btn-admin-refresh'),
    btnAdminLogout: document.getElementById('btn-admin-logout'),
    adminStatTotal: document.getElementById('admin-stat-total'),
    adminStatActive: document.getElementById('admin-stat-active'),
    adminClientSearch: document.getElementById('admin-client-search'),
    adminClientsList: document.getElementById('admin-clients-list'),
    adminLogsList: document.getElementById('admin-logs-list'),
    adminCommunityForm: document.getElementById('admin-community-form'),
    adminPostTitle: document.getElementById('admin-post-title'),
    adminPostMsg: document.getElementById('admin-post-msg'),
    adminGeoText: document.getElementById('admin-geo-text'),
    btnSetGymLocation: document.getElementById('btn-set-gym-location'),
    adminManualCoords: document.getElementById('admin-manual-coords'),
    btnSaveManualCoords: document.getElementById('btn-save-manual-coords'),
    btnToggleGeo: document.getElementById('btn-toggle-geo'),

    appMain: document.getElementById('app-main'),
    weekBar: document.getElementById('week-bar'),
    weekStatusLabel: document.getElementById('week-status-label'),
    weekRangeLabel: document.getElementById('week-range-label'),
    btnPrevWeek: document.getElementById('btn-prev-week'),
    btnNextWeek: document.getElementById('btn-next-week'),

    viewTrain: document.getElementById('view-train'),
    viewSummary: document.getElementById('view-summary'),
    viewMetrics: document.getElementById('view-metrics'),
    viewTimer: document.getElementById('view-timer'),
    viewTips: document.getElementById('view-tips'),
    viewHolidays: document.getElementById('view-holidays'),

    daysStrip: document.getElementById('days-strip'),
    trainDayHeading: document.getElementById('train-day-heading'),
    trainDaySub: document.getElementById('train-day-sub'),
    btnClearDay: document.getElementById('btn-clear-day'),
    exerciseSearch: document.getElementById('exercise-search'),
    muscleCards: document.getElementById('muscle-cards'),

    saveBar: document.getElementById('save-bar'),
    saveBarCount: document.getElementById('save-bar-count'),
    saveBarDay: document.getElementById('save-bar-day'),
    btnSaveDay: document.getElementById('btn-save-day'),

    statDays: document.getElementById('stat-days'),
    statExercises: document.getElementById('stat-exercises'),
    statGroups: document.getElementById('stat-groups'),
    statKcal: document.getElementById('stat-kcal'),
    weekOverviewStrip: document.getElementById('week-overview-strip'),
    summaryList: document.getElementById('summary-list'),
    btnShareSummaryWa: document.getElementById('btn-share-summary-wa'),

    // Cronómetro / Temporizador
    modeRest: document.getElementById('mode-rest'),
    modeCustom: document.getElementById('mode-custom'),
    timerRingProgress: document.getElementById('timer-ring-progress'),
    timerDisplay: document.getElementById('timer-display'),
    timerStatusText: document.getElementById('timer-status-text'),
    timerPresets: document.getElementById('timer-presets'),
    timerCustomInputs: document.getElementById('timer-custom-inputs'),
    customMins: document.getElementById('custom-mins'),
    customSecs: document.getElementById('custom-secs'),
    btnTimerReset: document.getElementById('btn-timer-reset'),
    btnTimerToggle: document.getElementById('btn-timer-toggle'),
    timerLiveDot: document.getElementById('timer-live-dot'),

    // Consejos
    tipHeroContainer: document.getElementById('tip-hero-container'),
    tipSmartContainer: document.getElementById('tip-smart-container'),
    tipsList: document.getElementById('tips-list'),

    // Calendario / Feriados
    btnPrevMonth: document.getElementById('btn-prev-month'),
    btnNextMonth: document.getElementById('btn-next-month'),
    calMonthLabel: document.getElementById('cal-month-label'),
    calGrid: document.getElementById('cal-grid'),
    holidaysList: document.getElementById('holidays-list'),

    // Tabs
    tabTrain: document.getElementById('tab-train'),
    tabSummary: document.getElementById('tab-summary'),
    tabMetrics: document.getElementById('tab-metrics'),
    tabTimer: document.getElementById('tab-timer'),
    tabTips: document.getElementById('tab-tips'),
    tabHolidays: document.getElementById('tab-holidays'),

    // Métricas Antropométricas
    btnOpenAnthro: document.getElementById('btn-open-anthro'),
    anthroCardSub: document.getElementById('anthro-card-sub'),
    anthroSummaryGrid: document.getElementById('anthro-summary-grid'),
    metricsLatestSub: document.getElementById('metrics-latest-sub'),
    metricsLatestGrid: document.getElementById('metrics-latest-grid'),
    anthroForm: document.getElementById('anthro-form'),
    anthroWeight: document.getElementById('anthro-weight'),
    anthroHeight: document.getElementById('anthro-height'),
    anthroFat: document.getElementById('anthro-fat'),
    anthroChest: document.getElementById('anthro-chest'),
    anthroWaist: document.getElementById('anthro-waist'),
    anthroHip: document.getElementById('anthro-hip'),
    anthroArm: document.getElementById('anthro-arm'),
    anthroThigh: document.getElementById('anthro-thigh'),
    anthroBmiPreview: document.getElementById('anthro-bmi-preview'),
    anthroHistoryList: document.getElementById('anthro-history-list'),

    // Perfil y Comunidad
    btnCommunityModal: document.getElementById('btn-community-modal'),
    communityBadge: document.getElementById('community-badge'),
    modalCommunity: document.getElementById('modal-community'),
    communityFeed: document.getElementById('community-feed'),
    btnProfileModal: document.getElementById('btn-profile-modal'),
    modalProfile: document.getElementById('modal-profile'),
    profileEditForm: document.getElementById('profile-edit-form'),
    editName: document.getElementById('edit-name'),
    editPhone: document.getElementById('edit-phone'),
    btnLogout: document.getElementById('btn-logout'),

    toast: document.getElementById('toast')
  };

  let communityPosts = [...DEFAULT_COMMUNITY_POSTS];

  function formatCommunityDate(rawDate) {
    if (!rawDate) return 'Zona Fitness Sur';
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return String(rawDate);
    return parsed.toLocaleString('es-VE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function renderCommunityFeed() {
    if (!communityPosts.length) {
      els.communityFeed.innerHTML = `<p class="summary-empty-text">No hay comunicados nuevos por ahora.</p>`;
      return;
    }
    els.communityFeed.innerHTML = communityPosts
      .map(
        (post) => `
          <article class="community-post">
            <span class="community-post-date">${escapeHtml(formatCommunityDate(post.date))}</span>
            <h4 class="community-post-title">${escapeHtml(post.title)}</h4>
            <p class="community-post-msg">${escapeHtml(post.message)}</p>
          </article>
        `
      )
      .join('');
  }

  function updateCommunityBadge() {
    if (!communityPosts.length) {
      els.communityBadge.classList.add('hidden');
      return;
    }
    const lastSeenId = localStorage.getItem(STORAGE_LAST_SEEN_POST_KEY);
    const latestId = communityPosts[0].id;
    const hasUnread = lastSeenId !== latestId;
    els.communityBadge.classList.toggle('hidden', !hasUnread);
    els.communityBadge.textContent = '1';
  }

  async function loadCommunityFromSheets() {
    updateCommunityBadge();
    if (!GOOGLE_SHEETS_WEBAPP_URL) return;
    try {
      const res = await fetch(`${GOOGLE_SHEETS_WEBAPP_URL}?action=get_community&_t=${Date.now()}`, {
        cache: 'no-store'
      });
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.posts) && data.posts.length > 0) {
        communityPosts = data.posts;
        if (!els.modalCommunity.classList.contains('hidden')) {
          renderCommunityFeed();
          try {
            localStorage.setItem(STORAGE_LAST_SEEN_POST_KEY, communityPosts[0].id);
          } catch {
            // Ignorar
          }
        }
        updateCommunityBadge();
      }
    } catch {
      // Mantener avisos por defecto si no hay conexión
    }
  }

  // =========================================================
  // SINCRONIZACIÓN CON GOOGLE SHEETS + CONTROL DE ACCESO
  // =========================================================
  async function syncToSheets(payload) {
    if (!GOOGLE_SHEETS_WEBAPP_URL) return { ok: true, active: true };
    try {
      const res = await fetch(GOOGLE_SHEETS_WEBAPP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data && data.active === false) {
        revokeLocalSession('Tu acceso en Zona Fitness Sur no está activo. Contacta a recepción.');
      }
      return data;
    } catch {
      return { ok: false, offline: true };
    }
  }

  async function verifyAccessWithSheets() {
    if (!GOOGLE_SHEETS_WEBAPP_URL || !state.profile || state.isAdmin) return;
    try {
      const url = `${GOOGLE_SHEETS_WEBAPP_URL}?action=check_access&phone=${encodeURIComponent(state.profile.phone)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.active === false && data.status === 'INACTIVO') {
        revokeLocalSession('Tu acceso en Zona Fitness Sur fue desactivado. Contacta a recepción.');
      } else if (data && data.found === false) {
        syncToSheets({ action: 'register', name: state.profile.name, phone: state.profile.phone });
      }
    } catch {
      // Si está sin conexión, permite seguir usando el historial local
    }
  }

  function revokeLocalSession(message) {
    state.profile = null;
    try {
      localStorage.removeItem(STORAGE_PROFILE_KEY);
    } catch {
      // Ignorar
    }
    els.modalProfile.classList.add('hidden');
    els.registerError.textContent = message || '';
    renderApp();
    if (message) showToast(message);
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  // Sonido suave al terminar el descanso
  function playDoneBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [0, 0.22].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.19);
      });
    } catch {
      // Silencioso si el navegador bloquea audio
    }
  }

  // =========================================================
  // RENDERIZADO PRINCIPAL
  // =========================================================
  function renderApp() {
    if (state.isAdmin) {
      els.onboarding.classList.add('hidden');
      els.workspace.classList.add('hidden');
      els.adminScreen.classList.remove('hidden');
      renderAdminPanel();
      return;
    }

    els.adminScreen.classList.add('hidden');

    if (!state.profile) {
      els.onboarding.classList.remove('hidden');
      els.workspace.classList.add('hidden');
      return;
    }

    els.onboarding.classList.add('hidden');
    els.workspace.classList.remove('hidden');

    const firstName = state.profile.name.trim().split(/\s+/)[0] || 'Miembro';
    els.headerUserName.textContent = firstName;

    const showWeekBar = state.activeTab === 'train' || state.activeTab === 'summary';
    els.weekBar.classList.toggle('hidden', !showWeekBar);
    if (showWeekBar) renderWeekHeader();

    els.viewTrain.classList.toggle('hidden', state.activeTab !== 'train');
    els.viewSummary.classList.toggle('hidden', state.activeTab !== 'summary');
    if (els.viewMetrics) els.viewMetrics.classList.toggle('hidden', state.activeTab !== 'metrics');
    els.viewTimer.classList.toggle('hidden', state.activeTab !== 'timer');
    els.viewTips.classList.toggle('hidden', state.activeTab !== 'tips');
    els.viewHolidays.classList.toggle('hidden', state.activeTab !== 'holidays');

    els.saveBar.classList.toggle('hidden', state.activeTab !== 'train');
    els.appMain.classList.toggle('no-savebar', state.activeTab !== 'train');

    els.tabTrain.classList.toggle('active', state.activeTab === 'train');
    els.tabSummary.classList.toggle('active', state.activeTab === 'summary');
    if (els.tabMetrics) els.tabMetrics.classList.toggle('active', state.activeTab === 'metrics');
    els.tabTimer.classList.toggle('active', state.activeTab === 'timer');
    els.tabTips.classList.toggle('active', state.activeTab === 'tips');
    els.tabHolidays.classList.toggle('active', state.activeTab === 'holidays');

    if (state.activeTab === 'train') {
      renderDaysStrip();
      renderTrainView();
      renderSaveBar();
    } else if (state.activeTab === 'summary') {
      renderSummaryView();
    } else if (state.activeTab === 'metrics') {
      renderMetricsView();
    } else if (state.activeTab === 'timer') {
      renderTimerUI();
    } else if (state.activeTab === 'tips') {
      renderTipsView();
    } else if (state.activeTab === 'holidays') {
      renderHolidaysView();
    }
  }

  function renderWeekHeader() {
    const days = getWeekDays(state.weekOffset);
    const first = days[0];
    const last = days[days.length - 1];

    if (state.weekOffset === 0) {
      els.weekStatusLabel.textContent = 'Semana actual';
    } else if (state.weekOffset === -1) {
      els.weekStatusLabel.textContent = 'Semana pasada';
    } else if (state.weekOffset < -1) {
      els.weekStatusLabel.textContent = `Hace ${Math.abs(state.weekOffset)} semanas`;
    } else if (state.weekOffset === 1) {
      els.weekStatusLabel.textContent = 'Próxima semana';
    } else {
      els.weekStatusLabel.textContent = `En ${state.weekOffset} semanas`;
    }

    els.weekRangeLabel.textContent = `${first.dayNum} ${first.monthShort} — ${last.dayNum} ${last.monthShort}`;
  }

  function renderDaysStrip() {
    const days = getWeekDays(state.weekOffset);
    els.daysStrip.innerHTML = days
      .map((d) => {
        const isActive = d.index === state.selectedDayIndex;
        const hasLog = countLogExercises(state.logs[d.key]) > 0;
        return `
          <button
            type="button"
            class="day-btn ${isActive ? 'active' : ''} ${hasLog ? 'has-log' : ''}"
            data-day-index="${d.index}"
            role="tab"
            aria-selected="${isActive}"
          >
            <span class="day-short">${d.short}</span>
            <span class="day-num">${d.dayNum}</span>
            <span class="day-dot" aria-hidden="true"></span>
          </button>
        `;
      })
      .join('');
  }

  function renderTrainView() {
    const dayObj = getSelectedDayObj();
    els.trainDayHeading.textContent = `RUTINA DEL ${dayObj.full.toUpperCase()}`;

    const totalDraft = countLogExercises(state.draft);
    els.btnClearDay.classList.toggle('hidden', totalDraft === 0);

    const savedCount = countLogExercises(state.logs[dayObj.key]);
    if (savedCount > 0 && !state.isDirty) {
      els.trainDaySub.textContent = `${dayObj.dayNum} ${dayObj.monthShort} · ${savedCount} ejercicios guardados`;
    } else {
      els.trainDaySub.textContent = `${dayObj.dayNum} ${dayObj.monthShort} · Toca una tarjeta y selecciona tus ejercicios`;
    }

    const query = state.searchQuery.trim().toLowerCase();

    const cardsHtml = window.ZFS_CATALOG.map((group) => {
      const selectedList = state.draft[group.id] || [];
      const filteredExercises = query
        ? group.exercises.filter(
            (ex) =>
              ex.toLowerCase().includes(query) ||
              group.name.toLowerCase().includes(query) ||
              group.tag.toLowerCase().includes(query)
          )
        : group.exercises;

      if (query && filteredExercises.length === 0) return '';

      const isOpen = query ? true : state.openCards.has(group.id);
      const hasSelected = selectedList.length > 0;

      const unit = group.unit || 'kg';
      const metricOptions = getOptionsForUnit(unit);
      const metricTitle = unit === 'min' ? 'Tiempo en minutos' : 'Peso en kilogramos';

      const buttonsHtml = filteredExercises
        .map((exerciseName) => {
          const foundEntry = selectedList.find((item) => normalizeEntry(item).name === exerciseName);
          const isSelected = Boolean(foundEntry);
          const norm = foundEntry ? normalizeEntry(foundEntry) : { value: 0, sets: 0, reps: 0 };
          const currentVal = norm.value;

          const optionsHtml = metricOptions
            .map((v) => `<option value="${v}" ${v === currentVal ? 'selected' : ''}>${v} ${unit}</option>`)
            .join('');

          const setsRepsHtml =
            unit !== 'min'
              ? `
                <div class="sr-picker" title="Series y repeticiones">
                  <select
                    class="sr-select"
                    data-sets-select="1"
                    data-group-id="${group.id}"
                    data-exercise="${escapeHtml(exerciseName)}"
                    aria-label="Series para ${escapeHtml(exerciseName)}"
                  >${SETS_OPTIONS.map((s) => `<option value="${s}" ${s === norm.sets ? 'selected' : ''}>${s === 0 ? 'Ser' : `${s}s`}</option>`).join('')}</select>
                  <span class="sr-x">×</span>
                  <select
                    class="sr-select"
                    data-reps-select="1"
                    data-group-id="${group.id}"
                    data-exercise="${escapeHtml(exerciseName)}"
                    aria-label="Repeticiones para ${escapeHtml(exerciseName)}"
                  >${REPS_OPTIONS.map((r) => `<option value="${r}" ${r === norm.reps ? 'selected' : ''}>${r === 0 ? 'Rep' : `${r}r`}</option>`).join('')}</select>
                </div>
              `
              : '';

          const metricPickerHtml = `
            <div class="weight-picker" title="${metricTitle}">
              <button
                type="button"
                class="weight-step-btn"
                data-weight-step="-1"
                data-group-id="${group.id}"
                data-exercise="${escapeHtml(exerciseName)}"
                aria-label="Bajar ${unit}"
              >−</button>
              <select
                class="weight-select"
                data-weight-select="1"
                data-group-id="${group.id}"
                data-exercise="${escapeHtml(exerciseName)}"
                aria-label="${metricTitle} para ${escapeHtml(exerciseName)}"
              >${optionsHtml}</select>
              <button
                type="button"
                class="weight-step-btn"
                data-weight-step="1"
                data-group-id="${group.id}"
                data-exercise="${escapeHtml(exerciseName)}"
                aria-label="Subir ${unit}"
              >+</button>
            </div>
          `;

          return `
            <div class="exercise-row ${isSelected ? 'selected' : ''}">
              <button
                type="button"
                class="exercise-btn"
                data-group-id="${group.id}"
                data-exercise="${escapeHtml(exerciseName)}"
                aria-pressed="${isSelected}"
              >
                <span class="exercise-check" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                </span>
                <span>${escapeHtml(exerciseName)}</span>
              </button>
              <div class="exercise-metrics">
                ${setsRepsHtml}
                ${metricPickerHtml}
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <article class="muscle-card ${isOpen ? 'open' : ''} ${hasSelected ? 'has-selected' : ''}">
          <button
            type="button"
            class="muscle-card-header"
            data-toggle-card="${group.id}"
            aria-expanded="${isOpen}"
          >
            <div class="muscle-card-left">
              <span class="muscle-icon-box" aria-hidden="true">${ICONS[group.icon] || ICONS.chest}</span>
              <div class="muscle-meta">
                <span class="muscle-tag">${group.tag}</span>
                <span class="muscle-name">${group.name}</span>
              </div>
            </div>
            <div class="muscle-card-right">
              <span class="muscle-count">${selectedList.length} / ${group.exercises.length}</span>
              <svg class="muscle-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </button>
          <div class="muscle-card-body">
            <div class="exercise-grid">
              ${buttonsHtml}
            </div>
          </div>
        </article>
      `;
    })
      .filter(Boolean)
      .join('');

    els.muscleCards.innerHTML =
      cardsHtml ||
      `<div class="summary-day-card empty"><p class="summary-empty-text">No encontramos ejercicios con "${escapeHtml(state.searchQuery)}".</p></div>`;
  }

  function renderSaveBar() {
    const dayObj = getSelectedDayObj();
    const count = countLogExercises(state.draft);
    const savedCount = countLogExercises(state.logs[dayObj.key]);

    els.saveBarCount.textContent = `${count} ${count === 1 ? 'EJERCICIO' : 'EJERCICIOS'}`;

    if (state.isDirty) {
      els.saveBarDay.textContent = `${dayObj.full} · Cambios sin guardar`;
      els.saveBarDay.classList.add('unsaved');
      els.btnSaveDay.textContent = 'Guardar día';
    } else if (savedCount > 0) {
      els.saveBarDay.textContent = `${dayObj.full} · Guardado ✓`;
      els.saveBarDay.classList.remove('unsaved');
      els.btnSaveDay.textContent = 'Guardado ✓';
    } else {
      els.saveBarDay.textContent = `${dayObj.full} · Selecciona y guarda`;
      els.saveBarDay.classList.remove('unsaved');
      els.btnSaveDay.textContent = 'Guardar día';
    }
  }

  // Estimación aproximada de calorías quemadas por día según ejercicios, series, peso y tiempo
  const GROUP_BASE_KCAL = {
    'piernas-gluteos': 68,
    espalda: 56,
    pecho: 54,
    hombros: 42,
    biceps: 36,
    triceps: 36,
    abdomen: 38,
    cardio: 120
  };

  function estimateDayCalories(dayLog) {
    if (!dayLog) return 0;
    let total = 0;
    window.ZFS_CATALOG.forEach((group) => {
      const list = dayLog[group.id];
      if (!Array.isArray(list) || list.length === 0) return;
      const base = GROUP_BASE_KCAL[group.id] || 45;
      list.forEach((raw) => {
        const entry = normalizeEntry(raw);
        if (group.unit === 'min') {
          total += entry.value > 0 ? entry.value * 9 : base;
        } else {
          const setsFactor = entry.sets > 0 ? entry.sets / 3 : 1;
          const weightBonus = entry.value > 0 ? Math.min(25, entry.value * 0.18) : 0;
          total += base * setsFactor + weightBonus;
        }
      });
    });
    return Math.round(total / 5) * 5;
  }

  function renderSummaryView() {
    const days = getWeekDays(state.weekOffset);
    let trainedDays = 0;
    let totalExercises = 0;
    let totalWeekKcal = 0;
    const uniqueGroups = new Set();

    const overviewHtml = days
      .map((d) => {
        const log = state.logs[d.key];
        const count = countLogExercises(log);
        if (count > 0) {
          trainedDays += 1;
          totalExercises += count;
          totalWeekKcal += estimateDayCalories(log);
          Object.keys(log).forEach((gid) => {
            if (log[gid] && log[gid].length > 0) uniqueGroups.add(gid);
          });
        }
        return `
          <div class="overview-day-pill ${count > 0 ? 'done' : ''}">
            <span class="ov-day">${d.short}</span>
            <span class="ov-count">${count > 0 ? count : '—'}</span>
          </div>
        `;
      })
      .join('');

    els.statDays.textContent = `${trainedDays}/6`;
    els.statExercises.textContent = String(totalExercises);
    els.statGroups.textContent = String(uniqueGroups.size);
    if (els.statKcal) els.statKcal.textContent = `~${totalWeekKcal}`;
    els.weekOverviewStrip.innerHTML = overviewHtml;

    const listHtml = days
      .map((d) => {
        const log = state.logs[d.key];
        const count = countLogExercises(log);

        if (count === 0) {
          return `
            <article class="summary-day-card empty">
              <div class="summary-day-top">
                <div>
                  <h3 class="summary-day-title">${d.full.toUpperCase()}</h3>
                  <div class="summary-day-date">${d.dayNum} ${d.monthShort}</div>
                </div>
                <button type="button" class="summary-edit-btn" data-jump-day="${d.index}">+ Registrar</button>
              </div>
              <p class="summary-empty-text">Sin ejercicios registrados este día.</p>
            </article>
          `;
        }

        const dayKcal = estimateDayCalories(log);

        const groupsHtml = window.ZFS_CATALOG.map((group) => {
          const exList = log[group.id];
          if (!exList || exList.length === 0) return '';
          return `
            <div class="summary-group-block">
              <div class="summary-group-name">${group.name} (${exList.length})</div>
              <div class="summary-ex-tags">
                ${exList.map((ex) => `<span class="summary-ex-tag">${escapeHtml(formatExerciseWithMetric(ex, group.unit || 'kg'))}</span>`).join('')}
              </div>
            </div>
          `;
        })
          .filter(Boolean)
          .join('');

        return `
          <article class="summary-day-card">
            <div class="summary-day-top">
              <div>
                <h3 class="summary-day-title">${d.full.toUpperCase()}</h3>
                <div class="summary-day-date">${d.dayNum} ${d.monthShort} · ${count} ${count === 1 ? 'ejercicio' : 'ejercicios'}</div>
              </div>
              <button type="button" class="summary-edit-btn" data-jump-day="${d.index}">Editar</button>
            </div>
            <div class="day-kcal-box">
              <div class="day-kcal-left">
                <span class="day-kcal-label">Calorías quemadas aprox.</span>
                <span class="day-kcal-sub">Según tus ejercicios del día</span>
              </div>
              <span class="day-kcal-value">~${dayKcal} kcal</span>
            </div>
            ${groupsHtml}
          </article>
        `;
      })
      .join('');

    els.summaryList.innerHTML = listHtml;
    renderAnthroSummaryCard();
  }

  // =========================================================
  // MÉTRICAS ANTROPOMÉTRICAS
  // =========================================================
  function computeBmi(weightKg, heightCm) {
    const w = Number(weightKg);
    const h = Number(heightCm) / 100;
    if (!w || !h || h <= 0) return null;
    const bmi = w / (h * h);
    let label = 'Normal';
    if (bmi < 18.5) label = 'Bajo peso';
    else if (bmi < 25) label = 'Normal';
    else if (bmi < 30) label = 'Sobrepeso';
    else label = 'Obesidad';
    return { value: bmi.toFixed(1), label };
  }

  function buildAnthroPillsHtml(latest, prev) {
    if (!latest) return '';
    const bmi = computeBmi(latest.weight, latest.height);
    const items = [];
    const addItem = (label, key, unit, accent = false) => {
      const v = latest[key];
      if (v === null || v === undefined || v === '') return;
      let deltaHtml = '';
      if (prev && prev[key] !== null && prev[key] !== undefined && prev[key] !== '') {
        const diff = Number(v) - Number(prev[key]);
        if (Math.abs(diff) >= 0.05) {
          const sign = diff > 0 ? '+' : '';
          deltaHtml = `<span class="anthro-pill-delta">${sign}${diff.toFixed(1)} ${unit}</span>`;
        }
      }
      items.push(`
        <div class="anthro-pill">
          <span class="anthro-pill-label">${label}</span>
          <span class="anthro-pill-val ${accent ? 'accent' : ''}">${v}${unit ? ' ' + unit : ''}</span>
          ${deltaHtml}
        </div>
      `);
    };

    addItem('Peso', 'weight', 'kg', true);
    if (bmi) {
      items.push(`
        <div class="anthro-pill">
          <span class="anthro-pill-label">IMC (${bmi.label})</span>
          <span class="anthro-pill-val accent">${bmi.value}</span>
        </div>
      `);
    }
    addItem('Estatura', 'height', 'cm');
    addItem('% Grasa', 'fat', '%', true);
    addItem('Pecho', 'chest', 'cm');
    addItem('Cintura', 'waist', 'cm');
    addItem('Cadera', 'hip', 'cm');
    addItem('Brazo', 'arm', 'cm');
    addItem('Muslo', 'thigh', 'cm');
    return items.join('');
  }

  function renderAnthroSummaryCard() {
    if (!els.anthroSummaryGrid || !els.anthroCardSub) return;
    const list = Array.isArray(state.anthropometry) ? state.anthropometry : [];
    if (list.length === 0) {
      els.anthroCardSub.textContent = 'Registra tu peso, estatura y medidas corporales';
      els.anthroSummaryGrid.innerHTML = '';
      return;
    }
    const latest = list[0];
    const prev = list[1] || null;
    els.anthroCardSub.textContent = `Última medición: ${latest.dateLabel || ''}`;
    els.anthroSummaryGrid.innerHTML = buildAnthroPillsHtml(latest, prev);
  }

  function updateAnthroBmiPreview() {
    if (!els.anthroBmiPreview) return;
    const bmi = computeBmi(els.anthroWeight && els.anthroWeight.value, els.anthroHeight && els.anthroHeight.value);
    if (!bmi) {
      els.anthroBmiPreview.classList.add('hidden');
      return;
    }
    els.anthroBmiPreview.textContent = `IMC estimado: ${bmi.value} · ${bmi.label}`;
    els.anthroBmiPreview.classList.remove('hidden');
  }

  function renderMetricsView() {
    const list = Array.isArray(state.anthropometry) ? state.anthropometry : [];
    if (els.metricsLatestGrid && els.metricsLatestSub) {
      if (list.length === 0) {
        els.metricsLatestSub.textContent = 'Aún no has registrado tus medidas corporales';
        els.metricsLatestGrid.innerHTML = '';
      } else {
        els.metricsLatestSub.textContent = `Última evaluación: ${list[0].dateLabel || ''}`;
        els.metricsLatestGrid.innerHTML = buildAnthroPillsHtml(list[0], list[1] || null);
      }
    }

    if (els.anthroHistoryList) {
      if (list.length === 0) {
        els.anthroHistoryList.innerHTML = `<div class="summary-day-card empty"><p class="summary-empty-text">Tus mediciones aparecerán aquí para comparar tu progreso mes a mes.</p></div>`;
      } else {
        els.anthroHistoryList.innerHTML = list
          .map((entry) => {
            const bmi = computeBmi(entry.weight, entry.height);
            const parts = [];
            if (entry.weight) parts.push(`Peso: ${entry.weight} kg`);
            if (entry.height) parts.push(`Estatura: ${entry.height} cm`);
            if (bmi) parts.push(`IMC: ${bmi.value} (${bmi.label})`);
            if (entry.fat) parts.push(`Grasa: ${entry.fat}%`);
            if (entry.chest) parts.push(`Pecho: ${entry.chest} cm`);
            if (entry.waist) parts.push(`Cintura: ${entry.waist} cm`);
            if (entry.hip) parts.push(`Cadera: ${entry.hip} cm`);
            if (entry.arm) parts.push(`Brazo: ${entry.arm} cm`);
            if (entry.thigh) parts.push(`Muslo: ${entry.thigh} cm`);
            return `
              <article class="tip-card">
                <div class="anthro-hist-top">
                  <span class="tip-card-cat">${escapeHtml(entry.dateLabel || '')}</span>
                  <button type="button" class="anthro-del-btn" data-anthro-del="${escapeHtml(entry.id)}">Borrar</button>
                </div>
                <p class="tip-card-text">${escapeHtml(parts.join(' · '))}</p>
              </article>
            `;
          })
          .join('');
      }
    }
    updateAnthroBmiPreview();
  }

  // =========================================================
  // TEMPORIZADOR (DESCANSO RÁPIDO + TEMPORIZADOR CONFIGURABLE)
  // =========================================================
  function formatTimeMs(ms) {
    const safeMs = Math.max(0, ms);
    const totalSec = Math.ceil(safeMs / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function getActiveTargetSeconds() {
    return timerState.mode === 'rest' ? timerState.presetSeconds : timerState.customSeconds;
  }

  function readCustomSecondsFromInputs() {
    const mins = Math.max(0, Math.min(99, parseInt(els.customMins.value, 10) || 0));
    const secs = Math.max(0, Math.min(59, parseInt(els.customSecs.value, 10) || 0));
    const total = mins * 60 + secs;
    return total > 0 ? total : 10;
  }

  function renderTimerUI() {
    const isRest = timerState.mode === 'rest';
    els.modeRest.classList.toggle('active', isRest);
    els.modeCustom.classList.toggle('active', !isRest);
    els.timerPresets.classList.toggle('hidden', !isRest);
    els.timerCustomInputs.classList.toggle('hidden', isRest);
    els.timerLiveDot.classList.toggle('hidden', !timerState.running);

    els.timerDisplay.textContent = formatTimeMs(timerState.remainingMs);
    const totalMs = getActiveTargetSeconds() * 1000;
    const isDone = !timerState.running && timerState.remainingMs === 0;
    const ratio = isDone ? 1 : totalMs > 0 ? Math.max(0, Math.min(1, timerState.remainingMs / totalMs)) : 0;
    els.timerRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    els.timerRingProgress.classList.toggle('done', isDone);
    els.timerStatusText.classList.toggle('done', isDone);
    els.timerStatusText.textContent = timerState.running
      ? isRest
        ? 'Descansando...'
        : 'Cuenta regresiva...'
      : isDone
      ? '¡Tiempo cumplido!'
      : 'Listo para iniciar';

    els.btnTimerToggle.textContent = timerState.running ? 'Pausar' : 'Iniciar';
  }

  function startTimer() {
    if (timerState.running) return;
    if (timerState.mode === 'custom' && timerState.remainingMs <= 0) {
      timerState.customSeconds = readCustomSecondsFromInputs();
      timerState.remainingMs = timerState.customSeconds * 1000;
    } else if (timerState.remainingMs <= 0) {
      timerState.remainingMs = getActiveTargetSeconds() * 1000;
    }
    timerState.running = true;
    timerState.lastTick = Date.now();
    timerState.intervalId = setInterval(() => {
      const now = Date.now();
      const delta = now - timerState.lastTick;
      timerState.lastTick = now;

      timerState.remainingMs = Math.max(0, timerState.remainingMs - delta);
      if (timerState.remainingMs === 0) {
        stopTimer();
        playDoneBeep();
        showToast(timerState.mode === 'rest' ? '¡Descanso terminado! Siguiente serie' : '¡Tiempo cumplido!');
      }

      renderTimerUI();
    }, 100);
    renderTimerUI();
  }

  function stopTimer() {
    timerState.running = false;
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    renderTimerUI();
  }

  function resetTimer() {
    stopTimer();
    if (timerState.mode === 'custom') {
      timerState.customSeconds = readCustomSecondsFromInputs();
    }
    timerState.remainingMs = getActiveTargetSeconds() * 1000;
    renderTimerUI();
  }

  // =========================================================
  // CONSEJOS DIARIOS
  // =========================================================
  function renderTipsView() {
    const jsDay = new Date().getDay();
    const todayTip = DAILY_TIPS[jsDay] || DAILY_TIPS[1];

    els.tipHeroContainer.innerHTML = `
      <article class="tip-hero-card">
        <span class="tip-badge">Consejo del ${todayTip.day}</span>
        <h3 class="tip-hero-title">${todayTip.title}</h3>
        <p class="tip-hero-body">${todayTip.body}</p>
      </article>
    `;

    // Consejo inteligente según lo que registró hoy
    const todayKey = formatDateKey(new Date());
    const todayLog = state.logs[todayKey];
    const loggedGroups = todayLog
      ? Object.keys(todayLog).filter((gid) => Array.isArray(todayLog[gid]) && todayLog[gid].length > 0)
      : [];

    if (loggedGroups.length > 0) {
      const primaryGroup = loggedGroups[0];
      const smartText = GROUP_SMART_TIPS[primaryGroup];
      els.tipSmartContainer.innerHTML = smartText
        ? `
          <div class="tip-smart-card">
            <div class="tip-smart-label">Recomendación para tu rutina de hoy</div>
            <p class="tip-smart-text">${smartText}</p>
          </div>
        `
        : '';
    } else {
      els.tipSmartContainer.innerHTML = `
        <div class="tip-smart-card">
          <div class="tip-smart-label">Coach ZFS</div>
          <p class="tip-smart-text">Cuando guardes tu rutina de hoy en <strong>Entrenar</strong>, aquí verás un consejo enfocado en el grupo muscular que trabajaste.</p>
        </div>
      `;
    }

    els.tipsList.innerHTML = GENERAL_TIPS.map(
      (tip) => `
        <article class="tip-card">
          <span class="tip-card-cat">${tip.category}</span>
          <h4 class="tip-card-title">${tip.title}</h4>
          <p class="tip-card-text">${tip.text}</p>
        </article>
      `
    ).join('');
  }

  // =========================================================
  // CALENDARIO DE DÍAS FERIADOS
  // =========================================================
  function findHolidayForDate(year, monthIndex, dayNum) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(dayNum).padStart(2, '0');
    const md = `${mm}-${dd}`;
    const ymd = `${year}-${mm}-${dd}`;
    return ZFS_HOLIDAYS.find((h) => h.md === md || h.ymd === ymd) || null;
  }

  function getUpcomingHolidays() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return ZFS_HOLIDAYS.map((h) => {
      const [mm, dd] = (h.md || '01-01').split('-').map(Number);
      let year = todayStart.getFullYear();
      let nextDate = new Date(year, mm - 1, dd);
      if (nextDate < todayStart) {
        year += 1;
        nextDate = new Date(year, mm - 1, dd);
      }
      return { ...h, monthIndex: mm - 1, dayNum: dd, year, nextDate };
    }).sort((a, b) => a.nextDate - b.nextDate);
  }

  function renderHolidaysView() {
    const year = state.calYear;
    const month = state.calMonth;
    els.calMonthLabel.textContent = `${MONTHS_FULL[month].toUpperCase()} ${year}`;

    const firstDayJs = new Date(year, month, 1).getDay(); // 0=Dom..6=Sab
    const startOffset = firstDayJs === 0 ? 6 : firstDayJs - 1; // Lunes = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const now = new Date();
    const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
    const todayNum = now.getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push('<div class="cal-cell empty"></div>');
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const jsDow = new Date(year, month, d).getDay();
      const holiday = findHolidayForDate(year, month, d);
      const isToday = isCurrentMonth && d === todayNum;
      const cls = [
        'cal-cell',
        jsDow === 0 ? 'sunday' : '',
        isToday ? 'today' : '',
        holiday ? 'holiday' : ''
      ]
        .filter(Boolean)
        .join(' ');
      const titleAttr = holiday ? ` title="${escapeHtml(holiday.title)}"` : '';
      const dotHtml = holiday ? '<span class="cal-holiday-dot" aria-hidden="true"></span>' : '';
      cells.push(`<div class="${cls}"${titleAttr}><span>${d}</span>${dotHtml}</div>`);
    }

    els.calGrid.innerHTML = cells.join('');

    const upcoming = getUpcomingHolidays();
    els.holidaysList.innerHTML = upcoming
      .map((h) => {
        const monthName = MONTHS_FULL[h.monthIndex] || '';
        return `
          <article class="tip-card holiday-clickable" data-cal-year="${h.year}" data-cal-month="${h.monthIndex}">
            <div class="holiday-item-row">
              <span class="tip-card-cat">${h.dayNum} de ${monthName} ${h.year}</span>
              <span class="holiday-status-pill">Cerrado</span>
            </div>
            <h4 class="tip-card-title">${escapeHtml(h.title)}</h4>
            <p class="tip-card-text">${escapeHtml(h.note)}</p>
          </article>
        `;
      })
      .join('');
  }

  // =========================================================
  // EVENTOS E INTERACCIÓN
  // =========================================================
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    els.btnInstallPwa.classList.remove('hidden');
  });

  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    els.btnInstallPwa.classList.add('hidden');
  }

  els.btnInstallPwa.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      return;
    }
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    showToast(
      isIOS
        ? 'En Safari: toca Compartir ↑ y "Agregar a inicio"'
        : 'En Chrome: toca Menú ⋮ y "Instalar app" o "Agregar a inicio"'
    );
  });

  els.registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = els.inputName.value.trim();
    const phone = els.inputPhone.value.trim();

    if (name.length < 2) {
      els.registerError.textContent = 'Por favor escribe tu nombre.';
      els.inputName.focus();
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      els.registerError.textContent = 'Ingresa un número de teléfono válido.';
      els.inputPhone.focus();
      return;
    }

    // Flujo de 2 pasos para administrador: "Zona Fitness Sur" + teléfono -> pide PIN
    if (name.toLowerCase().replace(/\s+/g, ' ') === 'zona fitness sur') {
      els.registerError.textContent = '';
      els.inputAdminPin.value = '';
      els.adminPinError.textContent = '';
      els.modalAdminPin.classList.remove('hidden');
      setTimeout(() => els.inputAdminPin.focus(), 80);
      return;
    }

    els.registerError.textContent = '';
    state.profile = { name, phone, createdAt: new Date().toISOString() };
    saveJSON(STORAGE_PROFILE_KEY, state.profile);
    loadDraftForSelectedDay();
    renderApp();
    showToast(`¡Bienvenido, ${name.split(/\s+/)[0]}!`);

    syncToSheets({ action: 'register', name, phone });
  });

  // =========================================================
  // PANEL ADMINISTRADOR + GEOLOCALIZACIÓN
  // =========================================================
  function distanceMeters(lat1, lng1, lat2, lng2) {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function loadGeoConfigFromSheets() {
    if (!GOOGLE_SHEETS_WEBAPP_URL) return;
    try {
      const res = await fetch(`${GOOGLE_SHEETS_WEBAPP_URL}?action=get_config`);
      const data = await res.json();
      if (data && data.ok) {
        state.geoConfig = {
          geoEnabled: Boolean(data.geoEnabled),
          geoLat: data.geoLat,
          geoLng: data.geoLng,
          geoRadiusM: data.geoRadiusM || 180
        };
        saveJSON(STORAGE_GEO_CONFIG_KEY, state.geoConfig);
      }
    } catch {
      // Usar última configuración guardada localmente
    }
  }

  function checkUserNearGym() {
    return new Promise((resolve) => {
      const cfg = state.geoConfig;
      if (!cfg || !cfg.geoEnabled || cfg.geoLat == null || cfg.geoLng == null) {
        resolve({ allowed: true });
        return;
      }
      if (!navigator.geolocation) {
        resolve({ allowed: false, message: 'Activa el GPS para guardar tu entrenamiento en Zona Fitness Sur.' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const dist = distanceMeters(pos.coords.latitude, pos.coords.longitude, cfg.geoLat, cfg.geoLng);
          if (dist <= (cfg.geoRadiusM || 180)) {
            resolve({ allowed: true });
          } else {
            resolve({
              allowed: false,
              message: `Debes estar en Zona Fitness Sur para guardar tu rutina (estás a ${Math.round(dist)} m).`
            });
          }
        },
        () => {
          resolve({
            allowed: false,
            message: 'Permite el acceso a tu ubicación para confirmar que estás en Zona Fitness Sur.'
          });
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  async function loadAdminDashboard() {
    if (!GOOGLE_SHEETS_WEBAPP_URL) return;
    try {
      const res = await fetch(
        `${GOOGLE_SHEETS_WEBAPP_URL}?action=admin_dashboard&pin=${encodeURIComponent(ADMIN_PIN_CODE)}`
      );
      const data = await res.json();
      if (data && data.ok) {
        state.adminData = {
          clients: Array.isArray(data.clients) ? data.clients : [],
          recentLogs: Array.isArray(data.recentLogs) ? data.recentLogs : []
        };
        if (data.config) {
          state.geoConfig = data.config;
          saveJSON(STORAGE_GEO_CONFIG_KEY, state.geoConfig);
        }
        renderAdminPanel();
      }
    } catch {
      showToast('Actualiza google-apps-script.gs en tu Sheet para ver datos en vivo');
    }
  }

  function renderAdminPanel() {
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.adminTab === state.adminTab);
    });
    ['clients', 'logs', 'community', 'security'].forEach((tab) => {
      const panel = document.getElementById(`admin-panel-${tab}`);
      if (panel) panel.classList.toggle('hidden', state.adminTab !== tab);
    });

    const rawClients = state.adminData.clients || [];
    const normPhone = (p) => String(p || '').replace(/\D/g, '').replace(/^0+/, '');
    const uniqueClientsMap = new Map();
    rawClients.forEach((c) => {
      const key = normPhone(c.phone) || (c.name || '').trim().toLowerCase();
      if (!key) return;
      const existing = uniqueClientsMap.get(key);
      if (!existing) {
        uniqueClientsMap.set(key, { ...c });
      } else {
        // Conserva el nombre/estado más reciente y conserva medidas si alguno las tiene
        uniqueClientsMap.set(key, {
          ...existing,
          ...c,
          latestMetrics: c.latestMetrics || existing.latestMetrics || null
        });
      }
    });
    const clients = Array.from(uniqueClientsMap.values());
    const activeCount = clients.filter((c) => c.status === 'ACTIVO').length;
    els.adminStatTotal.textContent = String(clients.length);
    els.adminStatActive.textContent = String(activeCount);

    const q = state.adminSearch.trim().toLowerCase();
    const filtered = q
      ? clients.filter(
          (c) => c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
        )
      : clients;

    els.adminClientsList.innerHTML =
      filtered
        .map((c) => {
          const m = c.latestMetrics;
          const mParts = [];
          if (m) {
            if (m.weight) mParts.push(`Peso: ${m.weight} kg`);
            if (m.height) mParts.push(`Est: ${m.height} cm`);
            if (m.bmi) mParts.push(`IMC: ${m.bmi}`);
            if (m.fat) mParts.push(`Grasa: ${m.fat}%`);
            if (m.waist) mParts.push(`Cintura: ${m.waist} cm`);
            if (m.chest) mParts.push(`Pecho: ${m.chest} cm`);
            if (m.hip) mParts.push(`Cadera: ${m.hip} cm`);
            if (m.arm) mParts.push(`Brazo: ${m.arm} cm`);
            if (m.thigh) mParts.push(`Muslo: ${m.thigh} cm`);
          }
          const metricsLine = mParts.length
            ? `<p class="tip-card-text" style="margin-top:4px;font-size:12px;"><strong>Medidas:</strong> ${escapeHtml(mParts.join(' · '))}</p>`
            : '';
          return `
          <article class="tip-card">
            <div class="holiday-item-row">
              <span class="tip-card-cat">${escapeHtml(c.phone)}</span>
              <span class="holiday-status-pill">${escapeHtml(c.status)}</span>
            </div>
            <h4 class="tip-card-title">${escapeHtml(c.name)}</h4>
            ${metricsLine}
            <div class="admin-client-actions">
              <button
                type="button"
                class="admin-mini-btn ${c.status === 'ACTIVO' ? '' : 'active-ok'}"
                data-admin-toggle-status="${escapeHtml(c.phone)}"
                data-next-status="${c.status === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'}"
              >${c.status === 'ACTIVO' ? 'Desactivar' : 'Activar'}</button>
              <button
                type="button"
                class="admin-mini-btn danger"
                data-admin-delete="${escapeHtml(c.phone)}"
                data-admin-name="${escapeHtml(c.name)}"
              >Eliminar</button>
            </div>
          </article>
        `;
        })
        .join('') || `<p class="summary-empty-text">Aún no hay atletas sincronizados (o pulsa Actualizar).</p>`;

    const rawLogs = state.adminData.recentLogs || [];
    const seenLogKeys = new Set();
    const logs = rawLogs.filter((l) => {
      const key = `${normPhone(l.phone)}|${l.dateKey || l.dayName || ''}`;
      if (seenLogKeys.has(key)) return false;
      seenLogKeys.add(key);
      return true;
    });
    els.adminLogsList.innerHTML =
      logs
        .map(
          (l) => `
          <article class="tip-card">
            <span class="tip-card-cat">${escapeHtml(l.dayName)} · ${escapeHtml(l.dateKey)}</span>
            <h4 class="tip-card-title">${escapeHtml(l.name)} (${escapeHtml(l.phone)})</h4>
            <p class="tip-card-text"><strong>${escapeHtml(l.groups)}</strong><br/>${escapeHtml(l.exercises)}</p>
          </article>
        `
        )
        .join('') || `<p class="summary-empty-text">Sin entrenamientos recientes registrados.</p>`;

    const cfg = state.geoConfig;
    if (cfg && cfg.geoLat != null && cfg.geoLng != null) {
      els.adminGeoText.textContent = `${cfg.geoEnabled ? 'ACTIVO' : 'DESACTIVADO'} · Radio ${cfg.geoRadiusM || 180}m (${Number(cfg.geoLat).toFixed(5)}, ${Number(cfg.geoLng).toFixed(5)})`;
    } else {
      els.adminGeoText.textContent = 'Ubicación del gimnasio no fijada todavía (bloqueo desactivado).';
    }
  }

  els.adminPinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = els.inputAdminPin.value.trim();
    if (entered !== ADMIN_PIN_CODE) {
      els.adminPinError.textContent = 'PIN incorrecto.';
      return;
    }
    els.adminPinError.textContent = '';
    els.modalAdminPin.classList.add('hidden');
    state.isAdmin = true;
    saveJSON(STORAGE_ADMIN_SESSION_KEY, true);
    renderApp();
    loadAdminDashboard();
    showToast('Bienvenido al Panel Administrador');
  });

  els.btnAdminRefresh.addEventListener('click', () => {
    loadAdminDashboard();
    showToast('Actualizando datos...');
  });

  els.btnAdminLogout.addEventListener('click', () => {
    state.isAdmin = false;
    saveJSON(STORAGE_ADMIN_SESSION_KEY, false);
    renderApp();
    showToast('Saliste del Panel Admin');
  });

  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.adminTab = btn.dataset.adminTab;
      renderAdminPanel();
    });
  });

  els.adminClientSearch.addEventListener('input', (e) => {
    state.adminSearch = e.target.value;
    renderAdminPanel();
  });

  els.adminClientsList.addEventListener('click', async (e) => {
    const toggleBtn = e.target.closest('[data-admin-toggle-status]');
    if (toggleBtn) {
      await syncToSheets({
        action: 'admin_set_status',
        pin: ADMIN_PIN_CODE,
        phone: toggleBtn.dataset.adminToggleStatus,
        status: toggleBtn.dataset.nextStatus
      });
      showToast(`Estado cambiado a ${toggleBtn.dataset.nextStatus}`);
      loadAdminDashboard();
      return;
    }

    const delBtn = e.target.closest('[data-admin-delete]');
    if (delBtn) {
      if (delBtn.disabled) return;
      const phone = delBtn.dataset.adminDelete || '';
      const name = delBtn.dataset.adminName || '';
      const normPhone = String(phone).replace(/\D/g, '').replace(/^0+/, '');
      const matchingRows = (state.adminData.clients || []).filter((c) => {
        const cNorm = String(c.phone || '').replace(/\D/g, '').replace(/^0+/, '');
        if (normPhone && cNorm) return cNorm === normPhone;
        return String(c.phone || '').trim() === phone.trim() && String(c.name || '').trim().toLowerCase() === name.trim().toLowerCase();
      }).length;
      const maxCalls = Math.min(Math.max(matchingRows, 1), 30);

      delBtn.disabled = true;
      delBtn.textContent = 'Eliminando...';

      let deletedAny = false;
      let lastError = '';

      for (let attempt = 0; attempt < maxCalls; attempt++) {
        const res = await syncToSheets({
          action: 'admin_delete_client',
          pin: ADMIN_PIN_CODE,
          phone,
          name
        });
        if (res && res.ok) {
          deletedAny = true;
          // Si el backend ya es la versión nueva (borra todas las filas de una vez), salir
          if (typeof res.deleted === 'number') break;
        } else {
          lastError = (res && res.error) || '';
          break;
        }
      }

      if (deletedAny) {
        showToast('Atleta eliminado');
      } else if (lastError) {
        showToast(`No se pudo eliminar: ${lastError}`);
      } else {
        showToast('No se pudo eliminar. Revisa tu conexión.');
      }
      await loadAdminDashboard();
    }
  });

  els.adminCommunityForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = els.adminPostTitle.value.trim();
    const message = els.adminPostMsg.value.trim();
    if (!title && !message) return;
    await syncToSheets({
      action: 'admin_post_community',
      pin: ADMIN_PIN_CODE,
      title,
      message
    });
    els.adminPostTitle.value = '';
    els.adminPostMsg.value = '';
    showToast('¡Aviso publicado en Comunidad!');
    loadCommunityFromSheets();
  });

  els.btnSetGymLocation.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Tu dispositivo no soporta GPS');
      return;
    }
    showToast('Obteniendo ubicación del gimnasio...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        state.geoConfig.geoLat = pos.coords.latitude;
        state.geoConfig.geoLng = pos.coords.longitude;
        state.geoConfig.geoEnabled = true;
        saveJSON(STORAGE_GEO_CONFIG_KEY, state.geoConfig);
        await syncToSheets({
          action: 'admin_set_location',
          pin: ADMIN_PIN_CODE,
          geoEnabled: true,
          geoLat: pos.coords.latitude,
          geoLng: pos.coords.longitude,
          geoRadiusM: 180
        });
        renderAdminPanel();
        showToast('¡Ubicación de Zona Fitness Sur guardada y activa!');
      },
      () => showToast('No se pudo obtener el GPS. Permite la ubicación e intenta de nuevo.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  function parseCoordsInput(text) {
    const raw = String(text || '').trim();
    // Soporta "10.6427, -71.6125" o enlaces de Google Maps con "@10.6427,-71.6125" o "q=10.6427,-71.6125"
    const match = raw.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
    if (!match) return null;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return null;
    }
    return { lat, lng };
  }

  els.btnSaveManualCoords.addEventListener('click', async () => {
    const parsed = parseCoordsInput(els.adminManualCoords.value);
    if (!parsed) {
      showToast('Pega coordenadas válidas (ej. 10.6427, -71.6125) o link de Maps');
      return;
    }
    state.geoConfig.geoLat = parsed.lat;
    state.geoConfig.geoLng = parsed.lng;
    state.geoConfig.geoEnabled = true;
    saveJSON(STORAGE_GEO_CONFIG_KEY, state.geoConfig);
    await syncToSheets({
      action: 'admin_set_location',
      pin: ADMIN_PIN_CODE,
      geoEnabled: true,
      geoLat: parsed.lat,
      geoLng: parsed.lng,
      geoRadiusM: 180
    });
    els.adminManualCoords.value = '';
    renderAdminPanel();
    showToast('¡Ubicación manual guardada y bloqueo ACTIVO!');
  });

  els.btnToggleGeo.addEventListener('click', async () => {
    state.geoConfig.geoEnabled = !state.geoConfig.geoEnabled;
    saveJSON(STORAGE_GEO_CONFIG_KEY, state.geoConfig);
    await syncToSheets({
      action: 'admin_set_location',
      pin: ADMIN_PIN_CODE,
      geoEnabled: state.geoConfig.geoEnabled
    });
    renderAdminPanel();
    showToast(state.geoConfig.geoEnabled ? 'Bloqueo por ubicación ACTIVADO' : 'Bloqueo por ubicación DESACTIVADO');
  });

  // Cambio de semana
  els.btnPrevWeek.addEventListener('click', () => {
    state.weekOffset -= 1;
    loadDraftForSelectedDay();
    renderApp();
  });

  els.btnNextWeek.addEventListener('click', () => {
    state.weekOffset += 1;
    loadDraftForSelectedDay();
    renderApp();
  });

  // Selección de día (Lun - Sáb)
  els.daysStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-day-index]');
    if (!btn) return;
    state.selectedDayIndex = Number(btn.dataset.dayIndex);
    loadDraftForSelectedDay();
    renderDaysStrip();
    renderTrainView();
    renderSaveBar();
  });

  function updateExerciseField(groupId, exerciseName, patch) {
    const unit = getGroupUnit(groupId);
    const current = state.draft[groupId] ? state.draft[groupId].map(normalizeEntry) : [];
    const idx = current.findIndex((item) => item.name === exerciseName);
    if (idx >= 0) {
      current[idx] = { ...current[idx], ...patch, unit };
    } else {
      current.push({ name: exerciseName, value: 0, sets: 0, reps: 0, ...patch, unit });
    }
    state.draft[groupId] = current;
    state.isDirty = true;
    renderTrainView();
    renderSaveBar();
  }

  function setExerciseMetric(groupId, exerciseName, newValue) {
    updateExerciseField(groupId, exerciseName, { value: newValue });
  }

  // Acordeón de tarjetas, toggle de ejercicios y selector de peso (kg) o tiempo (min)
  els.muscleCards.addEventListener('click', (e) => {
    const toggleHeader = e.target.closest('[data-toggle-card]');
    if (toggleHeader) {
      const groupId = toggleHeader.dataset.toggleCard;
      if (state.openCards.has(groupId)) {
        state.openCards.delete(groupId);
      } else {
        state.openCards.add(groupId);
      }
      renderTrainView();
      return;
    }

    const stepBtn = e.target.closest('[data-weight-step]');
    if (stepBtn) {
      const groupId = stepBtn.dataset.groupId;
      const exerciseName = stepBtn.dataset.exercise;
      const dir = Number(stepBtn.dataset.weightStep);
      const unit = getGroupUnit(groupId);
      const options = getOptionsForUnit(unit);
      const currentList = state.draft[groupId] ? state.draft[groupId].map(normalizeEntry) : [];
      const found = currentList.find((item) => item.name === exerciseName);
      const currentVal = found ? found.value : 0;
      const curIdx = Math.max(0, options.indexOf(currentVal));
      const nextIdx = Math.max(0, Math.min(options.length - 1, curIdx + dir));
      setExerciseMetric(groupId, exerciseName, options[nextIdx]);
      return;
    }

    const exBtn = e.target.closest('[data-exercise]');
    if (exBtn && exBtn.classList.contains('exercise-btn')) {
      const groupId = exBtn.dataset.groupId;
      const exerciseName = exBtn.dataset.exercise;
      const unit = getGroupUnit(groupId);
      const current = state.draft[groupId] ? state.draft[groupId].map(normalizeEntry) : [];
      const idx = current.findIndex((item) => item.name === exerciseName);

      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push({ name: exerciseName, value: 0, unit });
      }

      if (current.length > 0) {
        state.draft[groupId] = current;
      } else {
        delete state.draft[groupId];
      }

      state.isDirty = true;
      renderTrainView();
      renderSaveBar();
    }
  });

  // Cambio desde las ruedas/select de kg, min, series o reps
  els.muscleCards.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-weight-select]');
    if (sel) {
      setExerciseMetric(sel.dataset.groupId, sel.dataset.exercise, Number(sel.value) || 0);
      return;
    }
    const setsSel = e.target.closest('[data-sets-select]');
    if (setsSel) {
      updateExerciseField(setsSel.dataset.groupId, setsSel.dataset.exercise, {
        sets: Number(setsSel.value) || 0
      });
      return;
    }
    const repsSel = e.target.closest('[data-reps-select]');
    if (repsSel) {
      updateExerciseField(repsSel.dataset.groupId, repsSel.dataset.exercise, {
        reps: Number(repsSel.value) || 0
      });
    }
  });

  // Rueda del mouse sobre el selector (desktop)
  els.muscleCards.addEventListener(
    'wheel',
    (e) => {
      const sel = e.target.closest('[data-weight-select]');
      if (!sel) return;
      e.preventDefault();
      const groupId = sel.dataset.groupId;
      const exerciseName = sel.dataset.exercise;
      const unit = getGroupUnit(groupId);
      const options = getOptionsForUnit(unit);
      const currentVal = Number(sel.value) || 0;
      const curIdx = Math.max(0, options.indexOf(currentVal));
      const dir = e.deltaY < 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(options.length - 1, curIdx + dir));
      setExerciseMetric(groupId, exerciseName, options[nextIdx]);
    },
    { passive: false }
  );

  // Buscador de ejercicios
  els.exerciseSearch.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderTrainView();
  });

  // Limpiar día actual (borra borrador, registro guardado y el punto debajo de la fecha)
  els.btnClearDay.addEventListener('click', () => {
    const dayObj = getSelectedDayObj();
    state.draft = {};
    delete state.logs[dayObj.key];
    saveJSON(STORAGE_LOGS_KEY, state.logs);
    state.isDirty = false;
    renderDaysStrip();
    renderTrainView();
    renderSaveBar();
    showToast(`Registro del ${dayObj.full} limpiado`);
  });

  // Guardar rutina del día (con verificación de ubicación si el admin la activó)
  els.btnSaveDay.addEventListener('click', async () => {
    const dayObj = getSelectedDayObj();
    const count = countLogExercises(state.draft);

    if (count > 0 && state.geoConfig && state.geoConfig.geoEnabled) {
      const geoCheck = await checkUserNearGym();
      if (!geoCheck.allowed) {
        showToast(geoCheck.message);
        return;
      }
    }

    if (count > 0) {
      state.logs[dayObj.key] = cloneLog(state.draft);
    } else {
      delete state.logs[dayObj.key];
    }

    saveJSON(STORAGE_LOGS_KEY, state.logs);
    state.isDirty = false;
    renderDaysStrip();
    renderTrainView();
    renderSaveBar();
    showToast(
      count > 0
        ? `¡Rutina del ${dayObj.full} guardada (${count})!`
        : `Se limpió el registro del ${dayObj.full}`
    );

    if (count > 0 && state.profile) {
      const groupNames = [];
      const allExercises = [];
      window.ZFS_CATALOG.forEach((group) => {
        const list = state.draft[group.id];
        if (list && list.length > 0) {
          groupNames.push(group.name);
          allExercises.push(...list.map((item) => formatExerciseWithMetric(item, group.unit || 'kg')));
        }
      });

      syncToSheets({
        action: 'save_log',
        name: state.profile.name,
        phone: state.profile.phone,
        dayName: dayObj.full,
        dateKey: dayObj.key,
        groups: groupNames.join(', '),
        exercises: allExercises.join(' | '),
        total: count
      });
    }
  });

  // Navegación inferior (4 pestañas)
  els.tabTrain.addEventListener('click', () => {
    state.activeTab = 'train';
    loadDraftForSelectedDay();
    renderApp();
  });

  els.tabSummary.addEventListener('click', () => {
    state.activeTab = 'summary';
    renderApp();
  });

  els.tabTimer.addEventListener('click', () => {
    state.activeTab = 'timer';
    renderApp();
  });

  els.tabTips.addEventListener('click', () => {
    state.activeTab = 'tips';
    renderApp();
  });

  els.tabHolidays.addEventListener('click', () => {
    state.activeTab = 'holidays';
    renderApp();
  });

  els.btnPrevMonth.addEventListener('click', () => {
    state.calMonth -= 1;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear -= 1;
    }
    renderHolidaysView();
  });

  els.btnNextMonth.addEventListener('click', () => {
    state.calMonth += 1;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear += 1;
    }
    renderHolidaysView();
  });

  // Al tocar una tarjeta de próximo feriado, saltar el calendario a ese mes
  els.holidaysList.addEventListener('click', (e) => {
    const card = e.target.closest('[data-cal-year]');
    if (!card) return;
    state.calYear = Number(card.dataset.calYear);
    state.calMonth = Number(card.dataset.calMonth);
    renderHolidaysView();
  });

  // Saltar desde Resumen a editar un día específico
  els.summaryList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-jump-day]');
    if (!btn) return;
    state.selectedDayIndex = Number(btn.dataset.jumpDay);
    state.activeTab = 'train';
    loadDraftForSelectedDay();
    renderApp();
  });

  // Compartir resumen semanal por WhatsApp
  els.btnShareSummaryWa.addEventListener('click', () => {
    const days = getWeekDays(state.weekOffset);
    const lines = [
      `*ZONA FITNESS SUR — Mi Resumen Semanal*`,
      `Cliente: ${state.profile.name}`,
      `Semana: ${days[0].dayNum} ${days[0].monthShort} al ${days[5].dayNum} ${days[5].monthShort}`,
      ''
    ];

    let hasAny = false;
    days.forEach((d) => {
      const log = state.logs[d.key];
      const count = countLogExercises(log);
      if (count > 0) {
        hasAny = true;
        lines.push(`*${d.full} (${d.dayNum} ${d.monthShort}):*`);
        window.ZFS_CATALOG.forEach((group) => {
          const exList = log[group.id];
          if (exList && exList.length > 0) {
            lines.push(`• ${group.name}: ${exList.map((item) => formatExerciseWithMetric(item, group.unit || 'kg')).join(', ')}`);
          }
        });
        lines.push('');
      }
    });

    if (!hasAny) {
      showToast('Aún no tienes ejercicios guardados esta semana');
      return;
    }

    const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  });

  // Eventos del Temporizador
  els.modeRest.addEventListener('click', () => {
    stopTimer();
    timerState.mode = 'rest';
    timerState.remainingMs = timerState.presetSeconds * 1000;
    renderTimerUI();
  });

  els.modeCustom.addEventListener('click', () => {
    stopTimer();
    timerState.mode = 'custom';
    timerState.customSeconds = readCustomSecondsFromInputs();
    timerState.remainingMs = timerState.customSeconds * 1000;
    renderTimerUI();
  });

  const handleCustomTimeInput = () => {
    if (timerState.mode !== 'custom') return;
    stopTimer();
    timerState.customSeconds = readCustomSecondsFromInputs();
    timerState.remainingMs = timerState.customSeconds * 1000;
    renderTimerUI();
  };

  els.customMins.addEventListener('input', handleCustomTimeInput);
  els.customSecs.addEventListener('input', handleCustomTimeInput);

  els.timerCustomInputs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-time-step]');
    if (!btn) return;
    const field = btn.dataset.timeStep;
    const dir = Number(btn.dataset.dir);
    if (field === 'mins') {
      const cur = parseInt(els.customMins.value, 10) || 0;
      els.customMins.value = String(Math.max(0, Math.min(99, cur + dir)));
    } else {
      const cur = parseInt(els.customSecs.value, 10) || 0;
      let next = cur + dir;
      if (next > 59) next = 0;
      if (next < 0) next = 55;
      els.customSecs.value = String(next);
    }
    handleCustomTimeInput();
  });

  els.timerPresets.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-seconds]');
    if (!btn) return;
    stopTimer();
    timerState.presetSeconds = Number(btn.dataset.seconds);
    timerState.remainingMs = timerState.presetSeconds * 1000;
    els.timerPresets.querySelectorAll('.preset-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    renderTimerUI();
  });

  els.btnTimerToggle.addEventListener('click', () => {
    if (timerState.running) {
      stopTimer();
    } else {
      startTimer();
    }
  });

  els.btnTimerReset.addEventListener('click', resetTimer);

  // Modal de Comunidad Zona Fitness Sur
  els.btnCommunityModal.addEventListener('click', () => {
    renderCommunityFeed();
    els.modalCommunity.classList.remove('hidden');
    if (communityPosts.length > 0) {
      try {
        localStorage.setItem(STORAGE_LAST_SEEN_POST_KEY, communityPosts[0].id);
      } catch {
        // Ignorar
      }
      updateCommunityBadge();
    }
    loadCommunityFromSheets();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      loadCommunityFromSheets();
    }
  });

  els.modalCommunity.addEventListener('click', (e) => {
    if (e.target === els.modalCommunity) els.modalCommunity.classList.add('hidden');
  });

  // Modal de Perfil
  els.btnProfileModal.addEventListener('click', () => {
    els.editName.value = state.profile.name;
    els.editPhone.value = state.profile.phone;
    els.modalProfile.classList.remove('hidden');
  });

  els.profileEditForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = els.editName.value.trim();
    const phone = els.editPhone.value.trim();
    if (!name || !phone) return;
    state.profile.name = name;
    state.profile.phone = phone;
    saveJSON(STORAGE_PROFILE_KEY, state.profile);
    els.modalProfile.classList.add('hidden');
    renderApp();
    showToast('Perfil actualizado');
  });

  els.btnLogout.addEventListener('click', () => {
    stopTimer();
    revokeLocalSession('');
    showToast('Sesión cerrada');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal).classList.add('hidden');
    });
  });

  els.modalProfile.addEventListener('click', (e) => {
    if (e.target === els.modalProfile) els.modalProfile.classList.add('hidden');
  });

  // Navegación a pestaña Métricas Antropométricas
  if (els.tabMetrics) {
    els.tabMetrics.addEventListener('click', () => {
      state.activeTab = 'metrics';
      renderApp();
    });
  }

  if (els.btnOpenAnthro) {
    els.btnOpenAnthro.addEventListener('click', () => {
      state.activeTab = 'metrics';
      renderApp();
    });
  }

  if (els.anthroWeight) els.anthroWeight.addEventListener('input', updateAnthroBmiPreview);
  if (els.anthroHeight) els.anthroHeight.addEventListener('input', updateAnthroBmiPreview);

  const clearAnthroFields = () => {
    if (!els.anthroForm) return;
    els.anthroForm.reset();
    updateAnthroBmiPreview();
    showToast('Campos limpiados');
  };

  const btnClearAnthro = document.getElementById('btn-clear-anthro');
  const btnClearAnthroTop = document.getElementById('btn-clear-anthro-top');
  if (btnClearAnthro) btnClearAnthro.addEventListener('click', clearAnthroFields);
  if (btnClearAnthroTop) btnClearAnthroTop.addEventListener('click', clearAnthroFields);

  // Flechas personalizadas negras sobre recuadro blanco en todos los campos de Métricas
  if (els.anthroForm) {
    els.anthroForm.querySelectorAll('input[type="number"]').forEach((input) => {
      if (input.parentElement && input.parentElement.classList.contains('anthro-num-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'anthro-num-wrap';
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);

      const spinBox = document.createElement('div');
      spinBox.className = 'anthro-spin-box';

      const btnUp = document.createElement('button');
      btnUp.type = 'button';
      btnUp.className = 'anthro-spin-btn';
      btnUp.setAttribute('aria-label', 'Subir');
      btnUp.textContent = '▲';

      const btnDown = document.createElement('button');
      btnDown.type = 'button';
      btnDown.className = 'anthro-spin-btn';
      btnDown.setAttribute('aria-label', 'Bajar');
      btnDown.textContent = '▼';

      const stepVal = (dir) => {
        const step = parseFloat(input.step) || 1;
        const min = input.min !== '' ? parseFloat(input.min) : 0;
        const max = input.max !== '' ? parseFloat(input.max) : 999;
        const current = parseFloat(input.value);
        const base = Number.isFinite(current) ? current : (dir > 0 ? min : min);
        const next = Math.min(max, Math.max(min, Math.round((base + dir * step) * 10) / 10));
        input.value = String(next);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };

      btnUp.addEventListener('click', () => stepVal(1));
      btnDown.addEventListener('click', () => stepVal(-1));

      spinBox.appendChild(btnUp);
      spinBox.appendChild(btnDown);
      wrap.appendChild(spinBox);
    });
  }

  if (els.anthroForm) {
    els.anthroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const readNum = (el) => {
        if (!el) return null;
        const v = parseFloat(el.value);
        return Number.isFinite(v) && v > 0 ? Math.round(v * 10) / 10 : null;
      };
      const entry = {
        id: `m_${Date.now()}`,
        createdAt: new Date().toISOString(),
        dateLabel: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
        weight: readNum(els.anthroWeight),
        height: readNum(els.anthroHeight),
        fat: readNum(els.anthroFat),
        chest: readNum(els.anthroChest),
        waist: readNum(els.anthroWaist),
        hip: readNum(els.anthroHip),
        arm: readNum(els.anthroArm),
        thigh: readNum(els.anthroThigh)
      };

      const hasAny = ['weight', 'height', 'fat', 'chest', 'waist', 'hip', 'arm', 'thigh'].some((k) => entry[k] !== null);
      if (!hasAny) {
        showToast('Ingresa al menos una medida corporal');
        return;
      }

      state.anthropometry = [entry, ...(Array.isArray(state.anthropometry) ? state.anthropometry : [])];
      saveJSON(STORAGE_ANTHRO_KEY, state.anthropometry);
      els.anthroForm.reset();
      renderMetricsView();
      renderAnthroSummaryCard();
      showToast('Medidas guardadas ✓');

      if (state.profile) {
        const bmi = computeBmi(entry.weight, entry.height);
        syncToSheets({
          action: 'save_metrics',
          name: state.profile.name,
          phone: state.profile.phone,
          weight: entry.weight || '',
          height: entry.height || '',
          bmi: bmi ? bmi.value : '',
          fat: entry.fat || '',
          chest: entry.chest || '',
          waist: entry.waist || '',
          hip: entry.hip || '',
          arm: entry.arm || '',
          thigh: entry.thigh || ''
        });
      }
    });
  }

  if (els.anthroHistoryList) {
    els.anthroHistoryList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-anthro-del]');
      if (!btn) return;
      const id = btn.dataset.anthroDel;
      state.anthropometry = (state.anthropometry || []).filter((item) => item.id !== id);
      saveJSON(STORAGE_ANTHRO_KEY, state.anthropometry);
      renderMetricsView();
      renderAnthroSummaryCard();
      showToast('Medición eliminada');
    });
  }

  // =========================================================
  // INICIO
  // =========================================================
  loadDraftForSelectedDay();
  renderApp();
  verifyAccessWithSheets();
  loadCommunityFromSheets();
  loadGeoConfigFromSheets();
  if (state.isAdmin) loadAdminDashboard();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
