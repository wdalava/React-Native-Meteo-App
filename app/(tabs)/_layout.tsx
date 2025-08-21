import React from "react";
import { Tabs } from "expo-router";
import { SvgXml } from "react-native-svg";
import { Platform } from "react-native";

const homeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 19v-6.733a4 4 0 0 0-1.245-2.9L13.378 3.31a2 2 0 0 0-2.755 0L4.245 9.367A4 4 0 0 0 3 12.267V19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2"/></svg>
`;

const searchSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24">
  <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" transform="scale(-1,1) translate(-24,0)">
    <path d="M10.76 13.24c-2.34-2.34-2.34-6.14 0-8.49 2.34-2.34 6.14-2.34 8.49 0 2.34 2.34 2.34 6.14 0 8.49-2.34 2.34-6.14 2.34-8.49 0Z"/>
    <path d="M10.5 13.5l-7.5 7.5"/>
  </g>
</svg>
`;

function TabIcon({
  svg,
  color,
  focused,
}: {
  svg: string;
  color: string;
  focused: boolean;
}) {
  // Si actif → fill = color, sinon fill = none
  let coloredSvg = svg.replace(/currentColor/g, color);
  coloredSvg = coloredSvg.replace(
    /fill="none"/g,
    `fill="${focused ? color : "none"}"`
  );
  return <SvgXml xml={coloredSvg} width={28} height={28} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: "#020b31ff",
          height: 100,
          borderTopWidth: Platform.OS === "ios" ? 1 : 0.5,
          borderTopColor: "rgba(34, 33, 77, .7)",
          paddingTop: 20,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarInactiveTintColor: "#d4d4d4ff",
        tabBarActiveTintColor: "#ffff",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon svg={homeSvg} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon svg={searchSvg} color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
