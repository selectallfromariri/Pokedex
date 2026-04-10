import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// ─── Type Colour Map ──────────────────────────────────────────────────────────

const TYPE_COLORS: Record<string, string> = {
  fire: "#FF6B35",
  water: "#4FC3F7",
  grass: "#66BB6A",
  electric: "#FDD835",
  psychic: "#EC407A",
  ice: "#80DEEA",
  dragon: "#7B61FF",
  dark: "#5D4037",
  fairy: "#F48FB1",
  normal: "#A5A5A5",
  fighting: "#D84315",
  flying: "#90CAF9",
  poison: "#AB47BC",
  ground: "#BCAAA4",
  rock: "#8D6E63",
  bug: "#AED581",
  ghost: "#7E57C2",
  steel: "#90A4AE",
};

const getTypeColor = (type: string) => TYPE_COLORS[type] ?? "#A5A5A5";
const pad = (n: number) => String(n).padStart(3, "0");
const cleanDesc = (text: string) =>
  text.replace(/[\n\f\r]/g, " ").replace(/\s+/g, " ").trim();

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypeBadge({ typeName }: { typeName: string }) {
  return (
    <View style={[styles.typeBadge, { backgroundColor: getTypeColor(typeName) + "33" }]}>
      <Text style={[styles.typeBadgeText, { color: getTypeColor(typeName) }]}>
        {typeName.toUpperCase()}
      </Text>
    </View>
  );
}

function StatBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(value / max, 1);
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <View style={styles.statBarBg}>
        <View style={[styles.statBarFill, { width: `${pct * 100}%` as any, backgroundColor: color }]} />
      </View>
    </View>
  );
}

// ─── Details Screen ───────────────────────────────────────────────────────────

interface Stat {
  base_stat: number;
  stat: { name: string };
}

interface FullPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  sprites: {
    front_default: string;
    back_default: string;
    front_shiny: string;
    back_shiny: string;
  };
  stats: Stat[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  base_experience: number;
}

export default function Details() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [pokemon, setPokemon] = useState<FullPokemon | null>(null);
  const [desc, setDesc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const [pkRes, spRes] = await Promise.all([
          fetch(`https://pokeapi.co/api/v2/pokemon/${id}/`),
          fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`),
        ]);
        const pkData: FullPokemon = await pkRes.json();
        const spData = await spRes.json();

        const entry = spData.flavor_text_entries?.find(
          (e: { language: { name: string }; flavor_text: string }) =>
            e.language.name === "en"
        );
        setDesc(entry ? cleanDesc(entry.flavor_text) : "No description available.");
        setPokemon(pkData);
      } catch {
        setDesc("No description available.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const primary = pokemon?.types[0]?.type.name ?? "normal";
  const accentColor = getTypeColor(primary);

  if (loading) {
    return (
      <View style={styles.centered}>
        <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Pokémon not found.</Text>
      </View>
    );
  }

  const statLabelMap: Record<string, string> = {
    hp: "HP",
    attack: "ATK",
    defense: "DEF",
    "special-attack": "SpA",
    "special-defense": "SpD",
    speed: "SPD",
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      {/* ── Hero Banner ── */}
      <View style={[styles.hero, { backgroundColor: accentColor + "18" }]}>
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heroId}>#{pad(pokemon.id)}</Text>
        <Text style={[styles.heroName, { color: "#FFFFFF" }]}>{pokemon.name}</Text>

        <View style={styles.heroTypes}>
          {pokemon.types.map((t) => (
            <TypeBadge key={t.type.name} typeName={t.type.name} />
          ))}
        </View>

        {/* Sprites row */}
        <View style={styles.heroSpritesRow}>
          {[
            { uri: pokemon.sprites.front_default, label: "Front" },
            { uri: pokemon.sprites.back_default, label: "Back" },
            { uri: pokemon.sprites.front_shiny, label: "Shiny" },
            { uri: pokemon.sprites.back_shiny, label: "Shiny Back" },
          ].map((s) => (
            s.uri && (
              <View key={s.label} style={styles.heroSpriteItem}>
                <Image source={{ uri: s.uri }} style={styles.heroSpriteImg} resizeMode="contain" />
                <Text style={styles.heroSpriteLabel}>{s.label}</Text>
              </View>
            )
          ))}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* ── Info Cards ── */}
        <View style={styles.infoGrid}>
          <View style={[styles.infoCard, { borderColor: accentColor + "44" }]}>
            <Text style={[styles.infoValue, { color: accentColor }]}>
              {(pokemon.height / 10).toFixed(1)} m
            </Text>
            <Text style={styles.infoLabel}>Height</Text>
          </View>
          <View style={[styles.infoCard, { borderColor: accentColor + "44" }]}>
            <Text style={[styles.infoValue, { color: accentColor }]}>
              {(pokemon.weight / 10).toFixed(1)} kg
            </Text>
            <Text style={styles.infoLabel}>Weight</Text>
          </View>
          <View style={[styles.infoCard, { borderColor: accentColor + "44" }]}>
            <Text style={[styles.infoValue, { color: accentColor }]}>
              {pokemon.base_experience ?? "—"}
            </Text>
            <Text style={styles.infoLabel}>Base XP</Text>
          </View>
        </View>

        {/* ── Abilities ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Abilities</Text>
          <View style={styles.abilitiesRow}>
            {pokemon.abilities.map((a) => (
              <View
                key={a.ability.name}
                style={[styles.abilityChip, { borderColor: accentColor + "66" }]}
              >
                <Text style={[styles.abilityText, { color: accentColor }]}>
                  {a.ability.name.replace(/-/g, " ")}
                </Text>
                {a.is_hidden && <Text style={styles.hiddenTag}>hidden</Text>}
              </View>
            ))}
          </View>
        </View>

        {/* ── Base Stats ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Base Stats</Text>
          {pokemon.stats.map((s) => (
            <StatBar
              key={s.stat.name}
              label={statLabelMap[s.stat.name] ?? s.stat.name}
              value={s.base_stat}
              max={255}
              color={accentColor}
            />
          ))}
        </View>

        {/* ── Description ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pokédex Entry</Text>
          <View style={[styles.descBox, { borderLeftColor: accentColor }]}>
            <Text style={styles.descText}>{desc}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0D0D" },
  centered: { flex: 1, backgroundColor: "#0D0D0D", justifyContent: "center", alignItems: "center", gap: 12 },
  loadingText: { color: "#666", fontSize: 14, fontWeight: "500" },
  errorText: { color: "#FF6B35", fontSize: 16, fontWeight: "600" },

  // Hero
  hero: {
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  backBtn: {
    alignSelf: "flex-start",
    marginBottom: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#1A1A1A",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  backBtnText: { color: "#AAAAAA", fontSize: 13, fontWeight: "600" },
  heroId: { fontSize: 12, fontWeight: "700", color: "#555", letterSpacing: 1, marginBottom: 4 },
  heroName: { fontSize: 32, fontWeight: "800", textTransform: "capitalize", letterSpacing: -0.5, marginBottom: 10 },
  heroTypes: { flexDirection: "row", gap: 8, marginBottom: 20 },

  // Sprites in hero
  heroSpritesRow: { flexDirection: "row", justifyContent: "center", gap: 8 },
  heroSpriteItem: { alignItems: "center", gap: 4 },
  heroSpriteImg: { width: 72, height: 72 },
  heroSpriteLabel: { fontSize: 10, color: "#666", fontWeight: "600", letterSpacing: 0.4 },

  // Scroll content
  scroll: { padding: 16, paddingBottom: 48, gap: 20 },

  // Info grid
  infoGrid: { flexDirection: "row", gap: 10 },
  infoCard: {
    flex: 1,
    backgroundColor: "#161616",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  infoValue: { fontSize: 18, fontWeight: "700" },
  infoLabel: { fontSize: 11, color: "#555", fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.4 },

  // Sections
  section: { gap: 12 },
  sectionTitle: { fontSize: 13, fontWeight: "800", color: "#AAAAAA", textTransform: "uppercase", letterSpacing: 1 },

  // Abilities
  abilitiesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  abilityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#161616",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  abilityText: { fontSize: 13, fontWeight: "600", textTransform: "capitalize" },
  hiddenTag: { fontSize: 10, color: "#555", fontWeight: "600", fontStyle: "italic" },

  // Stats
  statRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  statLabel: { fontSize: 11, fontWeight: "700", color: "#555", width: 36, textTransform: "uppercase", letterSpacing: 0.4 },
  statValue: { fontSize: 13, fontWeight: "700", width: 32, textAlign: "right" },
  statBarBg: { flex: 1, height: 6, backgroundColor: "#222", borderRadius: 4, overflow: "hidden" },
  statBarFill: { height: "100%", borderRadius: 4 },

  // Description
  descBox: { backgroundColor: "#1A1A1A", borderRadius: 10, padding: 14, borderLeftWidth: 3 },
  descText: { fontSize: 13, color: "#BBBBBB", lineHeight: 20, fontStyle: "italic" },

  // Type badge
  typeBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  typeBadgeText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.6 },
});