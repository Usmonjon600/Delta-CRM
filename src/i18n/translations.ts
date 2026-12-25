export type Language = 'uz' | 'en' | 'ru';

export interface Translations {
  brand: {
    subtitle: string;
  };
  nav: {
    menuTitle: string;
    dashboard: string;
    employees: string;
    clients: string;
    serviceTypes: string;
    messages: string;
    finance: string;
    settings: string;
    collapse: string;
    expand: string;
    crmTitle: string;
    crmSubtitle: string;
  };
  sections: {
    dashboardTitle: string;
    dashboardSubtitle: string;
    employeesTitle: string;
    employeesSubtitle: string;
    clientsTitle: string;
    clientsSubtitle: string;
    serviceTypesTitle: string;
    serviceTypesSubtitle: string;
    messagesTitle: string;
    messagesSubtitle: string;
    financeTitle: string;
    financeSubtitle: string;
    settingsTitle: string;
    settingsSubtitle: string;
  };
  clients: {
    heading: string;
    description: string;
    addNewBtn: string;
    searchPlaceholder: string;
    emptyState: string;
    columns: {
      fullName: string;
      phone: string;
      address: string;
      balance: string;
      debt: string;
      contracts: string;
      actions: string;
    };
    actions: {
      addDebt: string;
      edit: string;
      deleteTitle: string;
    };
    form: {
      addTitle: string;
      editTitle: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      addressLabel: string;
      addressPlaceholder: string;
      balanceLabel: string;
      debtLabel: string;
      contractsLabel: string;
      cancel: string;
      save: string;
      create: string;
      validationError: string;
    };
    debtModal: {
      title: string;
      clientLabel: string;
      currentDebtLabel: string;
      amountLabel: string;
      noteLabel: string;
      notePlaceholder: string;
      submit: string;
      cancel: string;
      invalidAmount: string;
    };
    deleteConfirm: {
      title: string;
      message: string;
      confirm: string;
      cancel: string;
    };
    toasts: {
      created: string;
      updated: string;
      debtAdded: string;
      deleted: string;
    };
  };
  settingsPanel: {
    heading: string;
    description: string;
    themeTitle: string;
    themeDescription: string;
    themeLight: string;
    themeDark: string;
    eyeProtectionTitle: string;
    eyeProtectionDescription: string;
    fontSizeTitle: string;
    fontSizeDescription: string;
    fontSmall: string;
    fontMedium: string;
    fontLarge: string;
  };
  auth: {
    systemSubtitle: string;
    modeCredentials: string;
    modePin: string;
    loginLabel: string;
    loginPlaceholder: string;
    passwordLabel: string;
    pinLabel: string;
    pinPlaceholder: string;
    submitBtn: string;
    logoutBtn: string;
    demoHint: string;
    roleWorkspaceTitle: string;
    roleWorkspaceHint: string;
    errors: {
      emptyFields: string;
      invalidCredentials: string;
      invalidPin: string;
      blocked: string;
    };
  };
  messages: {
    heading: string;
    description: string;
    placeholder: string;
    sendBtn: string;
  };
  serviceTypes: {
    heading: string;
    description: string;
    addBtn: string;
    emptyState: string;
    columns: {
      name: string;
      price: string;
      actions: string;
    };
    actions: {
      edit: string;
      delete: string;
    };
    form: {
      addTitle: string;
      editTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      priceLabel: string;
      cancel: string;
      save: string;
      validationError: string;
    };
    deleteConfirm: {
      title: string;
      message: string;
      confirm: string;
      cancel: string;
    };
    toasts: {
      created: string;
      updated: string;
      deleted: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  uz: {
    brand: {
      subtitle: 'Boshqaruv tizimi',
    },
    nav: {
      menuTitle: 'Boshqaruv menyusi',
      dashboard: 'Bosh sahifa',
      employees: 'Xodimlar Reestri',
      clients: 'Mijozlar Bazasi',
      serviceTypes: 'Xizmatlar turlari va narxlari',
      messages: 'Xabarlar / Aloqa markazi',
      finance: 'FCC',
      settings: 'Sozlamalar',
      collapse: 'Menyuni yig‘ish',
      expand: 'Menyuni kengaytirish',
      crmTitle: 'DELTA Xizmatlar CRM',
      crmSubtitle: 'Xorijda o‘qish va viza markazi',
    },
    sections: {
      dashboardTitle: 'Dashboard',
      dashboardSubtitle: 'Xorijda o‘qish va viza xizmatlari moliyaviy tahlili',
      employeesTitle: 'Xodimlar Reestri',
      employeesSubtitle: 'Xodimlar, balans, bedjik va ish faoliyati boshqaruvi',
      clientsTitle: 'MIJOZLAR BAZASI',
      clientsSubtitle: 'Mijozlar ro‘yxati, hisob-kitoblar va qarzlar boshqaruvi',
      serviceTypesTitle: 'Xizmatlar turlari va narxlari',
      serviceTypesSubtitle: 'Xizmat turlarini yaratish, narxlarni tahrirlash va boshqarish',
      messagesTitle: 'Xabarlar / Aloqa markazi',
      messagesSubtitle: 'Operator va kassa bo‘limi bilan tezkor ichki xabar almashish',
      financeTitle: 'Moliyaviy Tasdiqlash Markazi [FCC]',
      financeSubtitle: 'Kassa, shartnomalar va xarajatlar nazorati',
      settingsTitle: 'Sozlamalar',
      settingsSubtitle: 'Tizim parametrlari va ruxsatlar',
    },
    clients: {
      heading: 'MIJOZLAR BAZASI',
      description: 'Mijozlar ro‘yxati, hisob-kitoblar va qarzlar boshqaruvi',
      addNewBtn: '+ YANGI MIJOZ',
      searchPlaceholder: 'MIJOZ QIDIRISH (ISM YOKI TELEFON)...',
      emptyState: 'Qidiruv bo‘yicha mijoz topilmadi.',
      columns: {
        fullName: 'ISM / SHARIF',
        phone: 'TELEFON',
        address: 'MANZIL',
        balance: 'BALANS',
        debt: 'QARZDORLIK',
        contracts: 'SHARTNOMALAR',
        actions: 'AMALLAR',
      },
      actions: {
        addDebt: 'QARZ +',
        edit: 'TAHRIR',
        deleteTitle: 'Mijozni o‘chirish',
      },
      form: {
        addTitle: 'YANGI MIJOZ QO‘SHISH',
        editTitle: 'MIJOZNI TAHRIRLASH',
        fullNameLabel: 'Ism / Sharif',
        fullNamePlaceholder: 'Masalan: Dilshodbek Ergashev',
        phoneLabel: 'Telefon raqami',
        phonePlaceholder: '+998 90 123 45 67',
        addressLabel: 'Manzil',
        addressPlaceholder: 'Masalan: Toshkent sh., Chilonzor',
        balanceLabel: 'Boshlang‘ich balans (UZS)',
        debtLabel: 'Qarz (UZS)',
        contractsLabel: 'Shartnomalar soni',
        cancel: 'Bekor qilish',
        save: 'Saqlash',
        create: 'Qo‘shish',
        validationError: 'Ism/Sharif va telefon raqami kiritilishi shart.',
      },
      debtModal: {
        title: 'MIJOZGA QARZ QO‘SHISH',
        clientLabel: 'Mijoz',
        currentDebtLabel: 'Joriy qarzdorlik',
        amountLabel: 'Qo‘shiladigan qarz summasi (UZS)',
        noteLabel: 'Izoh (ixtiyoriy)',
        notePlaceholder: 'Masalan: Viza yig‘imi uchun qoldiq to‘lov',
        submit: 'Qarz qo‘shish',
        cancel: 'Bekor qilish',
        invalidAmount: 'Musbat summa kiriting.',
      },
      deleteConfirm: {
        title: 'Mijozni o‘chirish',
        message: 'Haqiqatan ham ushbu mijozni bazadan o‘chirmoqchimisiz?',
        confirm: 'Ha, o‘chirish',
        cancel: 'Bekor qilish',
      },
      toasts: {
        created: 'Yangi mijoz bazaga qo‘shildi.',
        updated: 'Mijoz ma’lumotlari yangilandi.',
        debtAdded: 'Mijoz qarzdorligi yangilandi.',
        deleted: 'Mijoz ro‘yxatdan o‘chirildi.',
      },
    },
    settingsPanel: {
      heading: 'Sozlamalar',
      description: 'Ranglar mavzusi, ko‘z himoyasi va matn o‘lchamini boshqarish',
      themeTitle: 'Ranglar mavzusi',
      themeDescription: 'Yorug‘ yoki qorong‘i rejimni tanlang',
      themeLight: 'Yorug‘ (Oq)',
      themeDark: 'Qorong‘i (Tungi)',
      eyeProtectionTitle: 'Ko‘z himoyasi (Tungi Filtr)',
      eyeProtectionDescription: 'Moviy nurlarni kamaytirish rejimi',
      fontSizeTitle: 'Matn o‘lchami',
      fontSizeDescription: 'Interfeysdagi harflar hajmini o‘zgartirish',
      fontSmall: 'Kichik',
      fontMedium: 'O‘rtacha',
      fontLarge: 'Katta',
    },
    auth: {
      systemSubtitle: 'Avtomatlashtirilgan boshqaruv tizimi',
      modeCredentials: 'Login va Parol',
      modePin: 'PIN-kod',
      loginLabel: 'Login',
      loginPlaceholder: 'kirish@delta.uz',
      passwordLabel: 'Parol',
      pinLabel: 'Maxsus PIN-KOD',
      pinPlaceholder: 'masalan: 7777',
      submitBtn: 'Tizimga kirish',
      logoutBtn: 'Tizimdan chiqish',
      demoHint: 'Admin demo: azizbek@delta.uz / delta123 (PIN: 7777)',
      roleWorkspaceTitle: 'Xodim ishchi kabineti',
      roleWorkspaceHint:
        'Sizning rolingiz uchun maxsus panel keyingi bosqichda faollashtiriladi.',
      errors: {
        emptyFields: 'Barcha maydonlarni to‘ldiring.',
        invalidCredentials: 'Login yoki parol noto‘g‘ri.',
        invalidPin: 'Kiritilgan PIN-kod noto‘g‘ri.',
        blocked: 'Sizning hisobingiz bloklangan. Administratorga murojaat qiling.',
      },
    },
    messages: {
      heading: 'Xabarlar / Aloqa markazi',
      description: 'Operator va kassa bo‘limi bilan tezkor ichki xabar almashish',
      placeholder: 'Xabar yozing...',
      sendBtn: 'Yuborish',
    },
    serviceTypes: {
      heading: 'Xizmatlar turlari va narxlari',
      description: 'Xizmat turlarini yaratish, narxlarni tahrirlash va boshqarish',
      addBtn: 'Xizmat qo‘shish',
      emptyState: 'Hozircha xizmat turlari kiritilmagan.',
      columns: {
        name: 'Xizmat turi',
        price: 'Boji / tannarxi',
        actions: 'Amallar',
      },
      actions: {
        edit: 'Tahrirlash',
        delete: 'O‘chirish',
      },
      form: {
        addTitle: 'Xizmat qo‘shish',
        editTitle: 'Xizmatni tahrirlash',
        nameLabel: 'Xizmat turi',
        namePlaceholder: 'Masalan: Viza konsultatsiyasi',
        priceLabel: 'Boji / tannarxi (so‘m)',
        cancel: 'Bekor qilish',
        save: 'Saqlash',
        validationError: 'Xizmat turi va narxini to‘g‘ri kiriting.',
      },
      deleteConfirm: {
        title: 'Xizmatni o‘chirish',
        message: 'Haqiqatan ham ushbu xizmat turini o‘chirmoqchimisiz?',
        confirm: 'Ha, o‘chirish',
        cancel: 'Bekor qilish',
      },
      toasts: {
        created: 'Yangi xizmat turi qo‘shildi.',
        updated: 'Xizmat ma’lumotlari yangilandi.',
        deleted: 'Xizmat turi o‘chirildi.',
      },
    },
  },
  en: {
    brand: {
      subtitle: 'Management System',
    },
    nav: {
      menuTitle: 'Management Menu',
      dashboard: 'Dashboard',
      employees: 'Employees Registry',
      clients: 'Clients Database',
      serviceTypes: 'Service Types & Prices',
      messages: 'Messages / Communication',
      finance: 'FCC',
      settings: 'Settings',
      collapse: 'Collapse menu',
      expand: 'Expand menu',
      crmTitle: 'DELTA Xizmatlar CRM',
      crmSubtitle: 'Study Abroad & Visa Center',
    },
    sections: {
      dashboardTitle: 'Dashboard',
      dashboardSubtitle: 'Financial analytics for study abroad & visa services',
      employeesTitle: 'Employees Registry',
      employeesSubtitle: 'Staff, balance, badges and work activity management',
      clientsTitle: 'CLIENTS DATABASE',
      clientsSubtitle: 'Client directory, balances and debt management',
      serviceTypesTitle: 'Service Types & Prices',
      serviceTypesSubtitle: 'Create service types, edit prices and manage catalog',
      messagesTitle: 'Messages / Communication Center',
      messagesSubtitle: 'Instant internal messaging with Operator and Cashier teams',
      financeTitle: 'Financial Confirmation Center [FCC]',
      financeSubtitle: 'Cashflow, contracts and expense control',
      settingsTitle: 'Settings',
      settingsSubtitle: 'System parameters and permissions',
    },
    clients: {
      heading: 'CLIENTS DATABASE',
      description: 'Client directory, balances and debt management',
      addNewBtn: '+ NEW CLIENT',
      searchPlaceholder: 'SEARCH CLIENT (NAME OR PHONE)...',
      emptyState: 'No clients match your search.',
      columns: {
        fullName: 'FULL NAME',
        phone: 'PHONE',
        address: 'ADDRESS',
        balance: 'BALANCE',
        debt: 'DEBT',
        contracts: 'CONTRACTS',
        actions: 'ACTIONS',
      },
      actions: {
        addDebt: 'DEBT +',
        edit: 'EDIT',
        deleteTitle: 'Delete client',
      },
      form: {
        addTitle: 'ADD NEW CLIENT',
        editTitle: 'EDIT CLIENT',
        fullNameLabel: 'Full Name',
        fullNamePlaceholder: 'e.g. Dilshodbek Ergashev',
        phoneLabel: 'Phone Number',
        phonePlaceholder: '+998 90 123 45 67',
        addressLabel: 'Address',
        addressPlaceholder: 'e.g. Tashkent, Chilanzar',
        balanceLabel: 'Initial Balance (UZS)',
        debtLabel: 'Debt (UZS)',
        contractsLabel: 'Contracts Count',
        cancel: 'Cancel',
        save: 'Save',
        create: 'Create',
        validationError: 'Full name and phone number are required.',
      },
      debtModal: {
        title: 'ADD DEBT TO CLIENT',
        clientLabel: 'Client',
        currentDebtLabel: 'Current Debt',
        amountLabel: 'Debt Amount to Add (UZS)',
        noteLabel: 'Note (optional)',
        notePlaceholder: 'e.g. Remaining visa fee balance',
        submit: 'Add Debt',
        cancel: 'Cancel',
        invalidAmount: 'Please enter a positive amount.',
      },
      deleteConfirm: {
        title: 'Delete Client',
        message: 'Are you sure you want to remove this client from the database?',
        confirm: 'Yes, delete',
        cancel: 'Cancel',
      },
      toasts: {
        created: 'New client added to database.',
        updated: 'Client details updated.',
        debtAdded: 'Client debt updated.',
        deleted: 'Client deleted from directory.',
      },
    },
    settingsPanel: {
      heading: 'Settings',
      description: 'Manage color theme, eye protection, and text size',
      themeTitle: 'Color Theme',
      themeDescription: 'Choose light or dark mode',
      themeLight: 'Light (White)',
      themeDark: 'Dark (Night)',
      eyeProtectionTitle: 'Eye Protection (Night Filter)',
      eyeProtectionDescription: 'Blue-light reduction mode',
      fontSizeTitle: 'Text Size',
      fontSizeDescription: 'Adjust interface font size',
      fontSmall: 'Small',
      fontMedium: 'Medium',
      fontLarge: 'Large',
    },
    auth: {
      systemSubtitle: 'Automated Management System',
      modeCredentials: 'Login & Password',
      modePin: 'PIN Code',
      loginLabel: 'Login',
      loginPlaceholder: 'kirish@delta.uz',
      passwordLabel: 'Password',
      pinLabel: 'Special PIN Code',
      pinPlaceholder: 'e.g. 7777',
      submitBtn: 'Sign In',
      logoutBtn: 'Sign Out',
      demoHint: 'Admin demo: azizbek@delta.uz / delta123 (PIN: 7777)',
      roleWorkspaceTitle: 'Employee Workspace',
      roleWorkspaceHint:
        'A dedicated workspace for your role will be enabled in the next step.',
      errors: {
        emptyFields: 'Please fill in all required fields.',
        invalidCredentials: 'Invalid login or password.',
        invalidPin: 'Invalid PIN code.',
        blocked: 'Your account is blocked. Please contact the administrator.',
      },
    },
    messages: {
      heading: 'Messages / Communication Center',
      description: 'Instant internal messaging with Operator and Cashier teams',
      placeholder: 'Type a message...',
      sendBtn: 'Send',
    },
    serviceTypes: {
      heading: 'Service Types & Prices',
      description: 'Create service types, edit prices and manage catalog',
      addBtn: 'Add Service',
      emptyState: 'No service types added yet.',
      columns: {
        name: 'Service Type',
        price: 'Fee / Cost',
        actions: 'Actions',
      },
      actions: {
        edit: 'Edit',
        delete: 'Delete',
      },
      form: {
        addTitle: 'Add Service',
        editTitle: 'Edit Service',
        nameLabel: 'Service Type',
        namePlaceholder: 'e.g. Visa Consultation',
        priceLabel: 'Fee / Cost (UZS)',
        cancel: 'Cancel',
        save: 'Save',
        validationError: 'Please enter a valid service type and price.',
      },
      deleteConfirm: {
        title: 'Delete Service',
        message: 'Are you sure you want to delete this service type?',
        confirm: 'Yes, delete',
        cancel: 'Cancel',
      },
      toasts: {
        created: 'New service type added.',
        updated: 'Service updated.',
        deleted: 'Service type deleted.',
      },
    },
  },
  ru: {
    brand: {
      subtitle: 'Система управления',
    },
    nav: {
      menuTitle: 'Меню управления',
      dashboard: 'Главная',
      employees: 'Реестр сотрудников',
      clients: 'База клиентов',
      serviceTypes: 'Виды услуг и цены',
      messages: 'Сообщения / Центр связи',
      finance: 'FCC',
      settings: 'Настройки',
      collapse: 'Свернуть меню',
      expand: 'Развернуть меню',
      crmTitle: 'DELTA Xizmatlar CRM',
      crmSubtitle: 'Центр обучения за рубежом и виз',
    },
    sections: {
      dashboardTitle: 'Дашборд',
      dashboardSubtitle: 'Финансовая аналитика обучения за рубежом и визовых услуг',
      employeesTitle: 'Реестр сотрудников',
      employeesSubtitle: 'Управление персоналом, балансом, бейджами и активностью',
      clientsTitle: 'БАЗА КЛИЕНТОВ',
      clientsSubtitle: 'Список клиентов, взаиморасчёты и управление задолженностью',
      serviceTypesTitle: 'Виды услуг и цены',
      serviceTypesSubtitle: 'Создание видов услуг, редактирование цен и управление',
      messagesTitle: 'Сообщения / Центр связи',
      messagesSubtitle: 'Быстрый внутренний обмен сообщениями с операторами и кассой',
      financeTitle: 'Центр финансового подтверждения [FCC]',
      financeSubtitle: 'Контроль кассы, договоров и расходов',
      settingsTitle: 'Настройки',
      settingsSubtitle: 'Параметры системы и права доступа',
    },
    clients: {
      heading: 'БАЗА КЛИЕНТОВ',
      description: 'Список клиентов, взаиморасчёты и управление задолженностью',
      addNewBtn: '+ НОВЫЙ КЛИЕНТ',
      searchPlaceholder: 'ПОИСК КЛИЕНТА (ИМЯ ИЛИ ТЕЛЕФОН)...',
      emptyState: 'По вашему запросу клиенты не найдены.',
      columns: {
        fullName: 'Ф.И.О.',
        phone: 'ТЕЛЕФОН',
        address: 'АДРЕС',
        balance: 'БАЛАНС',
        debt: 'ЗАДОЛЖЕННОСТЬ',
        contracts: 'ДОГОВОРЫ',
        actions: 'ДЕЙСТВИЯ',
      },
      actions: {
        addDebt: 'ДОЛГ +',
        edit: 'РЕДАКТ.',
        deleteTitle: 'Удалить клиента',
      },
      form: {
        addTitle: 'ДОБАВИТЬ КЛИЕНТА',
        editTitle: 'РЕДАКТИРОВАТЬ КЛИЕНТА',
        fullNameLabel: 'Ф.И.О.',
        fullNamePlaceholder: 'Например: Дилшодбек Эргашев',
        phoneLabel: 'Номер телефона',
        phonePlaceholder: '+998 90 123 45 67',
        addressLabel: 'Адрес',
        addressPlaceholder: 'Например: г. Ташкент, Чиланзар',
        balanceLabel: 'Начальный баланс (UZS)',
        debtLabel: 'Задолженность (UZS)',
        contractsLabel: 'Количество договоров',
        cancel: 'Отмена',
        save: 'Сохранить',
        create: 'Добавить',
        validationError: 'Необходимо указать Ф.И.О. и номер телефона.',
      },
      debtModal: {
        title: 'ДОБАВИТЬ ДОЛГ КЛИЕНТУ',
        clientLabel: 'Клиент',
        currentDebtLabel: 'Текущий долг',
        amountLabel: 'Сумма долга (UZS)',
        noteLabel: 'Примечание (необязательно)',
        notePlaceholder: 'Например: Остаток оплаты за визовый сбор',
        submit: 'Добавить долг',
        cancel: 'Отмена',
        invalidAmount: 'Введите положительную сумму.',
      },
      deleteConfirm: {
        title: 'Удаление клиента',
        message: 'Вы действительно хотите удалить этого клиента из базы?',
        confirm: 'Да, удалить',
        cancel: 'Отмена',
      },
      toasts: {
        created: 'Новый клиент добавлен в базу.',
        updated: 'Данные клиента обновлены.',
        debtAdded: 'Задолженность клиента обновлена.',
        deleted: 'Клиент удалён из списка.',
      },
    },
    settingsPanel: {
      heading: 'Настройки',
      description: 'Управление цветовой темой, защитой глаз и размером текста',
      themeTitle: 'Цветовая тема',
      themeDescription: 'Выберите светлый или тёмный режим',
      themeLight: 'Светлая (Белая)',
      themeDark: 'Тёмная (Ночная)',
      eyeProtectionTitle: 'Защита глаз (Ночной фильтр)',
      eyeProtectionDescription: 'Режим снижения синего излучения',
      fontSizeTitle: 'Размер текста',
      fontSizeDescription: 'Изменение размера шрифта интерфейса',
      fontSmall: 'Мелкий',
      fontMedium: 'Средний',
      fontLarge: 'Крупный',
    },
    auth: {
      systemSubtitle: 'Автоматизированная система управления',
      modeCredentials: 'Логин и Пароль',
      modePin: 'PIN-код',
      loginLabel: 'Логин',
      loginPlaceholder: 'kirish@delta.uz',
      passwordLabel: 'Пароль',
      pinLabel: 'Специальный PIN-код',
      pinPlaceholder: 'например: 7777',
      submitBtn: 'Войти в систему',
      logoutBtn: 'Выйти',
      demoHint: 'Демо Admin: azizbek@delta.uz / delta123 (PIN: 7777)',
      roleWorkspaceTitle: 'Рабочий кабинет сотрудника',
      roleWorkspaceHint:
        'Специальная панель для вашей роли будет активирована на следующем этапе.',
      errors: {
        emptyFields: 'Заполните все обязательные поля.',
        invalidCredentials: 'Неверный логин или пароль.',
        invalidPin: 'Введён неверный PIN-код.',
        blocked: 'Ваш аккаунт заблокирован. Обратитесь к администратору.',
      },
    },
    messages: {
      heading: 'Сообщения / Центр связи',
      description: 'Быстрый внутренний обмен сообщениями с операторами и кассой',
      placeholder: 'Напишите сообщение...',
      sendBtn: 'Отправить',
    },
    serviceTypes: {
      heading: 'Виды услуг и цены',
      description: 'Создание видов услуг, редактирование цен и управление',
      addBtn: 'Добавить услугу',
      emptyState: 'Виды услуг пока не добавлены.',
      columns: {
        name: 'Вид услуги',
        price: 'Пошлина / Себестоимость',
        actions: 'Действия',
      },
      actions: {
        edit: 'Редактировать',
        delete: 'Удалить',
      },
      form: {
        addTitle: 'Добавить услугу',
        editTitle: 'Редактировать услугу',
        nameLabel: 'Вид услуги',
        namePlaceholder: 'Например: Визовая консультация',
        priceLabel: 'Пошлина / Себестоимость (UZS)',
        cancel: 'Отмена',
        save: 'Сохранить',
        validationError: 'Введите корректный вид услуги и цену.',
      },
      deleteConfirm: {
        title: 'Удаление услуги',
        message: 'Вы действительно хотите удалить этот вид услуги?',
        confirm: 'Да, удалить',
        cancel: 'Отмена',
      },
      toasts: {
        created: 'Новый вид услуги добавлен.',
        updated: 'Услуга обновлена.',
        deleted: 'Вид услуги удалён.',
      },
    },
  },
};
