import 'styled-components';
import theme from '@/app/global/theme';

// Faz o TypeScript conhecer o formato do tema (theme.colors, etc.).
// O Record<string, string> permite acessar cores dinamicamente: theme.colors[$background]
type AppTheme = typeof theme;

declare module 'styled-components' {
  export interface DefaultTheme extends Omit<AppTheme, 'colors'> {
    colors: AppTheme['colors'] & Record<string, string>;
  }
}
