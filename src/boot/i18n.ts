import { boot } from 'quasar/wrappers';
import { createI18n } from 'vue-i18n';
import messages from 'src/i18n';

// Instância exportada para uso fora do contexto do componente Vue
export let i18n: any;

export type MessageLanguages = keyof typeof messages;
export type MessageSchema = (typeof messages)['pt-BR'];

// Função para obter o locale inicial
function getInitialLocale(): string {
  const savedLocale = localStorage.getItem('app-locale');
  if (savedLocale && ['pt-BR', 'en-US', 'es'].includes(savedLocale)) {
    return savedLocale;
  }

  const browserLocale = navigator.language || 'pt-BR';

  if (browserLocale.startsWith('pt')) {
    return 'pt-BR';
  } else if (browserLocale.startsWith('es')) {
    return 'es';
  } else if (browserLocale.startsWith('en')) {
    return 'en-US';
  }

  return 'pt-BR'; // Fallback padrão
}

export default boot(({ app }) => {
  i18n = createI18n({
    legacy: false,
    locale: getInitialLocale(),
    fallbackLocale: 'pt-BR',
    messages,
    globalInjection: true,
  });

  app.use(i18n);
});
