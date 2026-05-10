/**
 * StatCard.tsx
 *
 * A glassy metric card used on the dashboard.
 * Shows an icon, title, value, and optional subtitle.
 */

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;           // emoji or SF-symbol fallback
  accentColor?: string;
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accentColor = '#6C63FF',
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, { borderColor: accentColor + '40' }]}
      activeOpacity={0.75}
      onPress={onPress}
      disabled={!onPress}
    >
      {/* Accent glow */}
      <View style={[styles.glow, { backgroundColor: accentColor + '18' }]} />

      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </TouchableOpacity>
  );
};

export default StatCard;

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    margin: 6,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  icon: {
    fontSize: 28,
    marginBottom: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
  },
});
