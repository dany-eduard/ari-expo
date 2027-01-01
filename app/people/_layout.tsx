import { Stack } from "expo-router";

export default function PeopleLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="new"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen name="[id]" />
      <Stack.Screen
        name="[id]/reports/new"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen name="[id]/reports/record" />
    </Stack>
  );
}
