import { Alert } from 'react-native';

/**
 * Shared placeholder for features that aren't wired up yet (e.g. social sign-in,
 * password reset). Nudges the user towards the working email/password flow.
 */
export const showComingSoon = (feature = 'This feature') =>
  Alert.alert(
    'Coming soon',
    `${feature} isn't available yet. Please continue with your email and password for now.`,
  );
