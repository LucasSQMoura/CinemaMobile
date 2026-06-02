import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#1e1e2e', borderTopColor: '#333' },
        tabBarActiveTintColor: '#e50914',
        tabBarInactiveTintColor: '#888',
      }}
    >
      <Tabs.Screen
        name="filmes"
        options={{ title: 'Filmes', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>🎬</Text> }}
      />
      <Tabs.Screen
        name="sessoes"
        options={{ title: 'Sessões', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>🎭</Text> }}
      />
      <Tabs.Screen
        name="meus-ingressos"
        options={{ title: 'Ingressos', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>🎟️</Text> }}
      />
      <Tabs.Screen name="compra" options={{ href: null }} />
      <Tabs.Screen name="comprovante" options={{ href: null }} />
    </Tabs>
  );
}