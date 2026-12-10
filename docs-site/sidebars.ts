import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docs: [
    'intro',
    'arquitetura',
    {
      type: 'category',
      label: 'Regras de Negócio',
      items: [
        'rn-02-totalizador-diario-de-calorias',
        'rn-04-sequencia-protegida',
      ],
    },
    'glossario',
  ],
};

export default sidebars;
