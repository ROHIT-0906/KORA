export const RESIDENCES_SECTION_META = {
  eyebrow: '02 — THE RESIDENCES',
  title: 'Three Typologies Across Twelve Private Plots',
  illustrativeNotice:
    'Prices, availability, and specifications are illustrative. Specification PDFs are conceptual until architectural floor plans are released.',
};

export const RESIDENCES = [
  {
    id: 'banyan',
    tabIndexLabel: '01',
    name: 'The Banyan Villa',
    formOption: '4 BHK Banyan',
    configuration: '4 BHK',
    plotArea: '8,200 sq. ft.',
    builtUpArea: '4,650 sq. ft.',
    highlights: [
      '42 ft private basalt lap pool',
      'Double-height living pavilion',
      'Sunken fire deck',
    ],
    indicativePrice: '₹7.4 Cr onwards',
    availability: '5 Units',
    unitCount: 5,
    image: '/images/residence-banyan.webp',
    width: 1600,
    height: 1000,
    imageAlt:
      'Conceptual architectural reference: minimalist modern courtyard pavilion opening onto stone terrace and lap pool',
    specPdfUrl: '/documents/kora-banyan-villa-illustrative-specs.pdf',
    specPdfLabel: 'Download Floor Plan & Specs (PDF)',
    enquireLabel: 'Enquire About This Residence',
  },
  {
    id: 'monsoon',
    tabIndexLabel: '02',
    name: 'The Monsoon Pavilion',
    formOption: '5 BHK Monsoon',
    configuration: '5 BHK',
    plotArea: '10,800 sq. ft.',
    builtUpArea: '5,900 sq. ft.',
    highlights: [
      'Wrap-around teak verandah',
      'Detached guest annexe',
      'Outdoor rain shower court',
    ],
    indicativePrice: '₹9.8 Cr onwards',
    availability: '4 Units',
    unitCount: 4,
    image: '/images/residence-monsoon.webp',
    width: 1600,
    height: 1000,
    imageAlt:
      'Conceptual architectural reference: tranquil infinity pool reflecting coconut palms in warm dusk light',
    specPdfUrl: '/documents/kora-monsoon-pavilion-illustrative-specs.pdf',
    specPdfLabel: 'Download Floor Plan & Specs (PDF)',
    enquireLabel: 'Enquire About This Residence',
  },
  {
    id: 'grove',
    tabIndexLabel: '03',
    name: 'The Grove Residence',
    formOption: '5 BHK Signature',
    configuration: '5 BHK Signature',
    plotArea: '13,500 sq. ft.',
    builtUpArea: '7,200 sq. ft.',
    highlights: [
      'Orchard boundary',
      'Private wellness and wine studio',
      '55 ft infinity pool',
    ],
    indicativePrice: '₹12.5 Cr onwards',
    availability: '3 Units',
    unitCount: 3,
    image: '/images/residence-grove.webp',
    width: 1040,
    height: 650,
    imageAlt:
      'Conceptual architectural reference: coastal tropical villas nestled in dense green grove overlooking beach cove and pool',
    specPdfUrl: '/documents/kora-grove-residence-illustrative-specs.pdf',
    specPdfLabel: 'Download Floor Plan & Specs (PDF)',
    enquireLabel: 'Enquire About This Residence',
  },
];

export const RESIDENCE_FORM_OPTIONS = RESIDENCES.map((item) => item.formOption);
