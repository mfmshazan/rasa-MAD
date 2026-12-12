import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

/** Auth flow (logged-out) screens. */
export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

/** Home -> Details stack. Details receives only the meal id (never the whole object). */
export type HomeStackParamList = {
  Home: undefined;
  Details: { mealId: string };
};

/** Bottom tabs shown once authenticated. */
export type AppTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  Favourites: undefined;
  Settings: undefined;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  NativeStackScreenProps<HomeStackParamList, T>;

export type AppTabScreenProps<T extends keyof AppTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, T>,
  HomeStackScreenProps<keyof HomeStackParamList>
>;

/** Enables typed useNavigation() without passing generics everywhere. */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends HomeStackParamList, AppTabParamList {}
  }
}
