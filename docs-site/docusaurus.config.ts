import type { Config } from '@docusaurus/types';                                                               
import type * as Preset from '@docusaurus/preset-classic';                                                     
                                                                                                               
const config: Config = {                                                                                       
  title: 'CTPS Fitness Challenge',                                                                             
  tagline: 'Documentação oficial do domínio',                                                                  
  url: 'https://example.com',                                                                                  
  baseUrl: '/',                                                                                                                                                                                                                                                                                                  
  i18n: {                                                                                                      
    defaultLocale: 'pt-BR',                                                                                       
    locales: ['pt-BR'],                                                                                           
  },                                                                                                           
                                                                                                               
  presets: [                                                                                                   
    [                                                                                                          
      'classic',                                                                                               
      {                                                                                                        
        docs: {                                                                                                
          sidebarPath: './sidebars.ts',
          routeBasePath: '/'                                                                        
        },                                                                                                     
        blog: false,                                                                                           
        theme: {                                                                                               
          customCss: './src/css/custom.css',                                                                   
        },                                                                                                     
      } satisfies Preset.Options,                                                                              
    ],                                                                                                         
  ],                                                                                                           
                                                                                                               
  themeConfig: {                                                                                               
    navbar: {                                                                                                  
      title: 'CTPS Fitness Challenge',                                                                         
      items: [],                                                                                               
    },                                                                                                         
  } satisfies Preset.ThemeConfig,                                                                              
};                                                                                                             
                                                                                                               
export default config;