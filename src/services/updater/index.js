import {Alert, Linking} from 'react-native';

const CURRENT_VERSION = '1.0.0';
// Endpoint del repositorio GitHub para verificar nuevas versiones publicadas
const GITHUB_RELEASES_API = 'https://api.github.com/repos/Felipe-1103/VRubi/releases/latest';

export const updateService = {
  // Versión actual de la app
  getCurrentVersion: () => CURRENT_VERSION,

  // Verificar actualizaciones de APK publicadas en GitHub Releases
  checkGitHubRelease: async () => {
    try {
      const res = await fetch(GITHUB_RELEASES_API);
      if (!res.ok) return;
      const data = await res.json();
      const tagVersion = data.tag_name?.replace('v', '') || '';

      if (tagVersion && tagVersion !== CURRENT_VERSION) {
        const downloadUrl = data.assets?.find(a => a.name.endsWith('.apk'))?.browser_download_url || data.html_url;
        Alert.alert(
          '🎉 ¡Nueva Versión Disponible!',
          `La versión ${tagVersion} ya está disponible. ¿Deseas descargar la actualización ahora?`,
          [
            {text: 'Más tarde', style: 'cancel'},
            {
              text: 'Descargar e Instalar',
              onPress: () => {
                if (downloadUrl) Linking.openURL(downloadUrl);
              },
            },
          ],
        );
      }
    } catch (e) {
      console.log('Error verificando GitHub Release:', e);
    }
  },

  // Ejecutar verificación general al abrir la app
  checkForUpdates: async () => {
    await updateService.checkGitHubRelease();
  },
};
