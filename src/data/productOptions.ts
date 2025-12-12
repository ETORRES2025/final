export interface OptionSection {
  id: string;
  title: string;
  type: 'radio' | 'checkbox';
  required?: boolean;
  max?: number; // For checkboxes
  options: string[];
}

export interface ProductOptionsConfig {
  [key: string]: {
    sections: OptionSection[];
  };
}

export const PRODUCT_OPTIONS: ProductOptionsConfig = {
  // --- ENTRADAS ---
  'carpaccio': {
    sections: [
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 2,
        options: ['Extra Parmesano', 'Extra Rúcula', 'Pan al ajo']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'ceviche': {
    sections: [
      {
        id: 'spiciness',
        title: 'Nivel de picante',
        type: 'radio',
        required: true,
        options: ['Sin ají', 'Bajo', 'Medio', 'Alto']
      },
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 2,
        options: ['Cancha extra', 'Camote extra', 'Choclo extra']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'caesar': {
    sections: [
      {
        id: 'dressing',
        title: 'Aderezo',
        type: 'radio',
        required: true,
        options: ['Mezclado', 'Aparte']
      },
      {
        id: 'extras',
        title: 'Adicionales',
        type: 'checkbox',
        max: 2,
        options: ['Pollo extra (+S/10)', 'Croutons extra', 'Parmesano extra']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },

  // --- PRINCIPALES ---
  'lomo': {
    sections: [
      {
        id: 'doneness',
        title: 'Término de la carne',
        type: 'radio',
        required: true,
        options: ['Bien cocido', '3/4', 'Medio', 'Inglés']
      },
      {
        id: 'extras',
        title: 'Guarnición extra',
        type: 'checkbox',
        max: 2,
        options: ['Arroz extra', 'Papas fritas extra', 'Huevo frito adicional']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'risotto': {
    sections: [
      {
        id: 'extras',
        title: 'Adicionales',
        type: 'checkbox',
        max: 2,
        options: ['Queso parmesano extra', 'Trufa negra extra (+S/15)']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'salmon': {
    sections: [
      {
        id: 'doneness',
        title: 'Término del salmón',
        type: 'radio',
        required: true,
        options: ['Bien cocido', 'Medio', 'A punto']
      },
      {
        id: 'side',
        title: 'Guarnición',
        type: 'radio',
        required: true,
        options: ['Vegetales asados', 'Puré de papas', 'Arroz blanco', 'Ensalada fresca']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'ossobuco': {
    sections: [
      {
        id: 'side',
        title: 'Guarnición',
        type: 'radio',
        required: true,
        options: ['Puré de papas', 'Arroz con choclo', 'Pasta a la mantequilla']
      },
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 1,
        options: ['Salsa extra', 'Queso parmesano']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'paella': {
    sections: [
      {
        id: 'extras',
        title: 'Acompañamientos',
        type: 'checkbox',
        max: 2,
        options: ['Limón extra', 'Ají al lado', 'Pan']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'pollo_brasa': {
    sections: [
      {
        id: 'part',
        title: 'Parte del pollo',
        type: 'radio',
        required: true,
        options: ['Pecho', 'Pierna']
      },
      {
        id: 'fries',
        title: 'Tipo de papas',
        type: 'radio',
        required: true,
        options: ['Papas fritas', 'Papas sancochadas', 'Ensalada (sin papas)']
      },
      {
        id: 'creams',
        title: 'Cremas',
        type: 'checkbox',
        max: 4,
        options: ['Todas las cremas', 'Mayonesa', 'Ketchup', 'Mostaza', 'Ají', 'Sin cremas']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'pasta_alfredo': {
    sections: [
      {
        id: 'extras',
        title: 'Adicionales',
        type: 'checkbox',
        max: 2,
        options: ['Queso parmesano extra', 'Pimienta recién molida', 'Pan al ajo']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },

  // --- POSTRES ---
  'tiramisu': {
    sections: [
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 2,
        options: ['Cacao extra', 'Shot de café extra']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'volcano': {
    sections: [
      {
        id: 'ice_cream',
        title: 'Sabor de helado',
        type: 'radio',
        required: true,
        options: ['Vainilla', 'Chocolate', 'Fresa']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'cheesecake': {
    sections: [
      {
        id: 'sauce',
        title: 'Salsa de frutos rojos',
        type: 'radio',
        required: true,
        options: ['Encima', 'Aparte']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'suspiro': {
    sections: [
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 1,
        options: ['Canela extra']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'tres_leches': {
    sections: [
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 2,
        options: ['Canela extra', 'Chantilly extra']
      },
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'helado_artesanal': {
    sections: [
      {
        id: 'flavors',
        title: 'Elige tus sabores (Max 2)',
        type: 'checkbox',
        max: 2,
        options: ['Vainilla', 'Chocolate', 'Fresa', 'Lúcuma', 'Mango']
      },
      {
        id: 'toppings',
        title: 'Toppings',
        type: 'checkbox',
        max: 2,
        options: ['Fudge', 'Grageas', 'Barquillo']
      }
    ]
  },

  // --- BEBIDAS ---
  'wine': {
    sections: [
      {
        id: 'temperature',
        title: 'Temperatura',
        type: 'radio',
        required: true,
        options: ['Temperatura ambiente', 'Frío']
      },
      {
        id: 'glasses',
        title: '¿Necesita copas?',
        type: 'radio',
        required: true,
        options: ['No', '1 copa', '2 copas']
      }
    ]
  },
  'pisco': {
    sections: [
      {
        id: 'bitters',
        title: 'Amargo de Angostura',
        type: 'radio',
        required: true,
        options: ['Normal', 'Extra', 'Sin amargo']
      },
      {
        id: 'ice',
        title: 'Hielo',
        type: 'radio',
        required: true,
        options: ['Normal', 'Poco hielo']
      }
    ]
  },
  'chicha': {
    sections: [
      {
        id: 'ice',
        title: 'Hielo',
        type: 'radio',
        required: true,
        options: ['Con hielo', 'Sin hielo']
      },
      {
        id: 'extras',
        title: 'Extras',
        type: 'checkbox',
        max: 1,
        options: ['Limón extra']
      }
    ]
  },
  'limonada': {
    sections: [
      {
        id: 'sweetener',
        title: 'Endulzante',
        type: 'radio',
        required: true,
        options: ['Azúcar', 'Stevia', 'Sin dulce']
      },
      {
        id: 'ice',
        title: 'Hielo',
        type: 'radio',
        required: true,
        options: ['Con hielo', 'Sin hielo']
      }
    ]
  },
  'gin_tonic': {
    sections: [
      {
        id: 'garnish',
        title: 'Decoración',
        type: 'radio',
        required: true,
        options: ['Rodaja de limón', 'Rodaja de pepino', 'Ambos']
      },
      {
        id: 'ice',
        title: 'Hielo',
        type: 'radio',
        required: true,
        options: ['Normal', 'Extra hielo']
      }
    ]
  },
  
  // Fallbacks by Category (if key not found)
  'entradas': {
    sections: [
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'principales': {
    sections: [
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'postres': {
    sections: [
      {
        id: 'cutlery',
        title: '¿Desea cubiertos?',
        type: 'radio',
        required: true,
        options: ['Si', 'No']
      }
    ]
  },
  'bebidas': {
    sections: [
      {
        id: 'temperature',
        title: 'Temperatura',
        type: 'radio',
        required: true,
        options: ['Helada', 'Al tiempo']
      }
    ]
  }
};
