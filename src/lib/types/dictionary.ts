export interface Dictionary {
  header: {
    title: string;
    subtitle: string;
    experience: string;
  };
  metadata: {
    home: {
      title: string;
      description: string;
      keywords: string;
    };
    catalog: {
      title: string;
      description: string;
      keywords: string;
    };
    about: {
      title: string;
      description: string;
      keywords: string;
    };
    puppy: {
      titleTemplate: string;
      descriptionTemplate: string;
      keywordsTemplate: string;
    };
  };
  navigation: {
    home: string;
    catalog: string;
    about: string;
    gallery?: string;
    contact?: string;
    menu: string;
    spanish?: string;
    english?: string;
  };
  buttons: {
    search_puppy: string;
    about_us: string;
    view_details: string;
    ask_about_puppy: string;
    ask_about_similar: string;
    back_to_catalog: string;
  };
  utils: {
    fallbacks: {
      noName: string;
      noCategory: string;
      noDescription: string;
      pet: string;
    };
    errors: {
      unexpected: string;
      unexpectedImageUpload: string;
    };
  };
  home: {
    available_now: string;
    availableDescription: string;
    viewAllPuppies: string;
    contactTitle: string;
    contactDescription: string;
    whatsappText: string;
    facebookText: string;
  };
  footer: {
    sections: {
      company: string;
      services: string;
    };
    links: {
      contact: string;
    };
    copyright: string;
    location?: string;
    phone: string;
    facebookUrl: string;
  };
  admin: {
    menu: string;
    puppys: string;
    auth: {
      login: {
        title: string;
        username: string;
        password: string;
        submit: string;
        submitting: string;
        usernamePlaceholder: string;
        passwordPlaceholder: string;
      };
      logout: {
        button: string;
        confirm: string;
      };
    };
    categories: {
      title: string;
      subtitle: string;
      loading: string;
      description: string;
      editDescription: string;
      basicInfo: string;
      empty: {
        title: string;
        description: string;
        button: string;
      };
      fields: {
        name: string;
        minPriceCOP: string;
        minPriceUSD: string;
      };
      placeholders: {
        name: string;
        minPriceCOP: string;
        minPriceUSD: string;
      };
      headers: {
        name: string;
        minPriceCOP: string;
        minPriceUSD: string;
        actions: string;
      };
      actions: {
        newCategory: string;
        edit: string;
        delete: string;
      };
      errors: {
        createFailed: string;
        updateFailed: string;
        deleteFailed: string;
      };
      deleteConfirmation: {
        title: string;
        message: string;
        warning: string;
        deleting: string;
      };
      filters: {
        title: string;
        clearFilters: string;
        searchLabel: string;
        searchPlaceholder: string;
        sortBy: string;
        sortByName: string;
        sortByPrice: string;
        sortOrder: string;
        ascending: string;
        descending: string;
        noResults: string;
        noResultsDescription: string;
      };
    };
    subtitle: string;
    dashboard: string;
    management: string;
    settings: string;
    forms: {
      save: string;
      cancel: string;
      create: string;
      edit: string;
      delete: string;
      description: string;
      basicInfo: string;
      fields: {
        name: string;
        description: string;
        ageYears: string;
        ageMonths: string;
        gender: string;
        category: string;
        fatherImage: string;
        motherImage: string;
        media: string;
      };
      placeholders: {
        name: string;
        description: string;
        ageYears: string;
        ageMonths: string;
        gender: string;
        category: string;
      };
      gender: {
        male: string;
        female: string;
      };
      sections: {
        parents: string;
        parentsDescription: string;
      };
      errors?: {
        createFailed?: string;
        validationFailed?: string;
        [key: string]: string | undefined;
      };
    };
    media: {
      upload: {
        title: string;
        description: string;
        dropText: string;
        supportText: string;
        maxFilesText: string;
        uploadedFiles: string;
        removeFile: string;
        uploading: string;
        fileTypes: {
          image: string;
          video: string;
        };
        errors: {
          fileSize: string;
          fileType: string;
          maxFiles: string;
          uploadFailed?: string;
          [key: string]: string | undefined;
        };
      };
    };
    table: {
      title: string;
      subtitle: string;
      loading: string;
      empty: {
        title: string;
        description: string;
        button: string;
      };
      headers: {
        image: string;
        name: string;
        category: string;
        gender: string;
        age: string;
        description: string;
        available: string;
        categoryPrice: string;
        actions: string;
      };
      actions: {
        newPet: string;
        view: string;
        edit: string;
        delete: string;
      };
      status: {
        available: string;
        unavailable: string;
      };
    };
    filters: {
      title: string;
      clearFilters: string;
      allCategories: string;
      allGenders: string;
      allStatuses: string;
      category: string;
      gender: string;
      availability: string;
      searchLabel: string;
      searchPlaceholder: string;
      noResults: string;
      noResultsDescription: string;
    };
    utils: {
      age: {
        lessThanMonth: string;
        month: string;
        months: string;
        year: string;
        yearAndMonth: string;
        yearAndMonths: string;
        years: string;
        yearsAndMonth: string;
        yearsAndMonths: string;
      };
      fileSize: {
        zeroBytes: string;
        bytes: string;
        kb: string;
        mb: string;
        gb: string;
      };
    };
  };
  catalog: {
    title: string;
    subtitle: string;
    loading: string;
    fromPrice: string;
    resultsCount: string;
    resultsCountZero: string;
    filtered: string;
    total: string;
    empty: {
      title: string;
      description: string;
    };
    filters: {
      title: string;
      clearFilters: string;
      category: string;
      gender: string;
      availability: string;
      allCategories: string;
      allGenders: string;
      allAvailability: string;
      available: string;
      unavailable: string;
    };
  };
  whatsapp?: {
    messageTemplate: string;
    messageTemplateUnavailable: string;
    basicMessage: string;
  };
  about?: {
    hero?: {
      title: string;
      subtitle: string;
      cta: string;
    };
    happyClients?: {
      title: string;
      subtitle: string;
      carouselTitle?: string;
      countriesTitle?: string;
      stats?: {
        puppies: string;
        countries: string;
        years: string;
        korean: string;
      };
    };
    experience?: {
      title: string;
      subtitle: string;
      timeline?: {
        [key: string]: string;
      };
    };
    breeding?: {
      title: string;
      subtitle: string;
      features?: string[];
    };
    certifications?: {
      title: string;
      subtitle: string;
      badges?: string[];
      difference?: {
        title: string;
        description: string;
      };
    };
    exports?: {
      title: string;
      subtitle: string;
      process?: string[];
      processTitle?: string;
      countriesTitle?: string;
      cta?: {
        title: string;
        description: string;
      };
    };
  };
  errors: {
    invalid_credentials: string;
    server_misconfigured: string;
    too_many_attempts: string;
    validation_failed: string;
    unauthorized: string;
    unexpected: string;
  };
}
