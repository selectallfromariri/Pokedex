import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PokemonType {
  type: { name: string };
}

interface Pokemon {
  name: string;
  url: string;
  image: string;
  backImage: string;
  height: number;
  weight: number;
  id: number;
  types: PokemonType[];
}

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function StatRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.min(value / max, 1);
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <View style={styles.statBar}>
        <View style={[styles.statFill, { width: `${pct * 100}%` as any }]} />
      </View>
    </View>
  );
}

// ─── Pokemon Card ─────────────────────────────────────────────────────────────

function PokemonCard({
  pokemon,
  expanded,
  onPress,
  onViewDetails,
}: {
  pokemon: Pokemon;
  expanded: boolean;
  onPress: () => void;
  onViewDetails: () => void;
}) {
  const primary = pokemon.types[0]?.type.name ?? "normal";
  const accentColor = getTypeColor(primary);

  const [desc, setDesc] = useState<string | null>(null);
  const [loadingDesc, setLoadingDesc] = useState(false);

  // Fetch description once card is expanded
  useEffect(() => {
    if (!expanded || desc !== null) return;
    setLoadingDesc(true);
    fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemon.id}/`)
      .then((r) => r.json())
      .then((data) => {
        const entry = data.flavor_text_entries?.find(
          (e: { language: { name: string }; flavor_text: string }) =>
            e.language.name === "en"
        );
        setDesc(entry ? cleanDesc(entry.flavor_text) : "No description available.");
      })
      .catch(() => setDesc("No description available."))
      .finally(() => setLoadingDesc(false));
  }, [expanded]);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, { borderColor: accentColor + "55" }]}
    >
      {/* ── Card Header ── */}
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.cardId}>#{pad(pokemon.id)}</Text>
          <Text style={styles.cardName}>{pokemon.name}</Text>
          <View style={styles.typesRow}>
            {pokemon.types.map((t) => (
              <TypeBadge key={t.type.name} typeName={t.type.name} />
            ))}
          </View>
        </View>
        <View style={styles.imageWrapper}>
          <View style={[styles.imageBg, { backgroundColor: accentColor + "22" }]}>
            <Image
              source={{ uri: pokemon.image }}
              style={styles.pokemonImage}
              resizeMode="contain"
            />
          </View>
        </View>
      </View>

      {/* ── Expanded Detail ── */}
      {expanded && (
        <View style={styles.cardDetail}>
          <View style={[styles.divider, { backgroundColor: accentColor + "33" }]} />

          {/* Square sprite tiles */}
          <View style={styles.spritesRow}>
            <View style={[styles.spriteBox, { borderColor: accentColor + "44" }]}>
              <Image
                source={{ uri: pokemon.image }}
                style={styles.spriteImage}
                resizeMode="contain"
              />
              <View style={styles.spriteLabelContainer}>
                <Text style={styles.spriteLabel}>FRONT</Text>
              </View>
            </View>

            <View style={[styles.spriteBox, { borderColor: accentColor + "44" }]}>
              <Image
                source={{ uri: pokemon.backImage }}
                style={styles.spriteImage}
                resizeMode="contain"
              />
              <View style={styles.spriteLabelContainer}>
                <Text style={styles.spriteLabel}>BACK</Text>
              </View>
            </View>
          </View>

          {/* Measure row */}
          <View style={styles.measureRow}>
            <View style={styles.measureItem}>
              <Text style={[styles.measureValue, { color: accentColor }]}>
                {(pokemon.height / 10).toFixed(1)} m
              </Text>
              <Text style={styles.measureLabel}>Height</Text>
            </View>
            <View style={styles.measureDivider} />
            <View style={styles.measureItem}>
              <Text style={[styles.measureValue, { color: accentColor }]}>
                {(pokemon.weight / 10).toFixed(1)} kg
              </Text>
              <Text style={styles.measureLabel}>Weight</Text>
            </View>
          </View>

          {/* Stat bars */}
          <StatRow label="HP"  value={pokemon.height * 3} max={150} />
          <StatRow label="ATK" value={pokemon.weight * 2} max={150} />
          <StatRow label="DEF" value={pokemon.height * 2} max={150} />

          {/* Description */}
          <View style={[styles.descBox, { borderLeftColor: accentColor }]}>
            {loadingDesc ? (
              <ActivityIndicator size="small" color={accentColor} />
            ) : (
              <Text style={styles.descText}>{desc}</Text>
            )}
          </View>

          {/* View Details button */}
          <TouchableOpacity
            style={[styles.detailsBtn, { borderColor: accentColor }]}
            onPress={onViewDetails}
            activeOpacity={0.8}
          >
            <Text style={[styles.detailsBtnText, { color: accentColor }]}>View Full Details →</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function Index() {
  const router = useRouter();
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // ── Search state ──
  const [query, setQuery] = useState("");
  const [searchResult, setSearchResult] = useState<Pokemon | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchPokemon();
  }, []);

  // Debounced search: filter locally, then hit API if no match
  useEffect(() => {
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      setSearchResult(null);
      setNotFound(false);
      return;
    }

    // Instant local filter
    const local = pokemon.find((p) => p.name.toLowerCase().includes(trimmed));
    if (local) {
      setSearchResult(null); // show filtered list instead
      setNotFound(false);
      return;
    }

    // Debounce API call (exact name search)
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      setNotFound(false);
      try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${trimmed}`);
        if (!res.ok) throw new Error("not found");
        const data = await res.json();
        const found: Pokemon = {
          name: data.name,
          url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`,
          id: data.id,
          image: data.sprites.front_default,
          backImage: data.sprites.back_default,
          height: data.height,
          weight: data.weight,
          types: data.types,
        };
        setSearchResult(found);
      } catch {
        setSearchResult(null);
        setNotFound(true);
      } finally {
        setSearching(false);
      }
    }, 500);
  }, [query, pokemon]);

  // Derive the list to render
  const trimmed = query.trim().toLowerCase();
  const displayList = searchResult
    ? [searchResult]
    : trimmed
    ? pokemon.filter((p) => p.name.toLowerCase().includes(trimmed))
    : pokemon;

  async function fetchPokemon() {
    try {
      const listRes = await fetch("https://pokeapi.co/api/v2/pokemon/?limit=100");
      const listData = await listRes.json();

      const details = await Promise.all(
        listData.results.map(async (p: { name: string; url: string }) => {
          const res = await fetch(p.url);
          const data = await res.json();
          return {
            name: data.name,
            url: p.url,
            id: data.id,
            image: data.sprites.front_default,
            backImage: data.sprites.back_default,
            height: data.height,
            weight: data.weight,
            types: data.types,
          } as Pokemon;
        })
      );

      setPokemon(details);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerDot} />
          <Text style={styles.headerTitle}>Pokédex</Text>
        </View>

        {/* Search bar */}
        <View style={styles.searchWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Pokémon by name…"
            placeholderTextColor="#444"
            value={query}
            onChangeText={(t) => {
              setQuery(t);
              setExpandedId(null);
            }}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(""); setNotFound(false); setSearchResult(null); }}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Content ── */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Loading Pokémon…</Text>
        </View>
      ) : searching ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Searching API…</Text>
        </View>
      ) : notFound ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.notFoundIcon}>😕</Text>
          <Text style={styles.notFoundText}>No Pokémon found for "{query.trim()}"</Text>
        </View>
      ) : (
        <FlatList
          data={displayList}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <PokemonCard
              pokemon={item}
              expanded={expandedId === item.id}
              onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
              onViewDetails={() => router.push({ pathname: "/details", params: { id: item.id } })}
            />
          )}
        />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Layout
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },

  // Header
  header: {
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: "#0D0D0D",
    borderBottomWidth: 1,
    borderBottomColor: "#1E1E1E",
    gap: 14,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FF6B35",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  // Search
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchIcon: {
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  clearBtn: {
    color: "#555",
    fontSize: 14,
    paddingHorizontal: 4,
  },
  // Not found
  notFoundIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  notFoundText: {
    color: "#555",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    color: "#666",
    fontSize: 14,
    fontWeight: "500",
  },

  // List
  list: {
    padding: 16,
    paddingBottom: 48,
    gap: 12,
  },

  // Card
  card: {
    backgroundColor: "#161616",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  cardHeaderLeft: {
    flex: 1,
    gap: 6,
  },
  cardId: {
    fontSize: 11,
    fontWeight: "700",
    color: "#444",
    letterSpacing: 0.8,
  },
  cardName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    textTransform: "capitalize",
  },
  typesRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  imageWrapper: {
    marginLeft: 12,
  },
  imageBg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  pokemonImage: {
    width: 80,
    height: 80,
  },

  // Expanded detail
  cardDetail: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  divider: {
    height: 1,
    marginBottom: 16,
  },

  // Square sprite tiles
  spritesRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  spriteBox: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: "#1C1C1C",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  spriteImage: {
    width: "80%",
    height: "80%",
  },
  spriteLabelContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#00000066",
    paddingVertical: 4,
    alignItems: "center",
  },
  spriteLabel: {
    fontSize: 10,
    color: "#AAAAAA",
    fontWeight: "700",
    letterSpacing: 1,
  },

  // Measure row
  measureRow: {
    flexDirection: "row",
    backgroundColor: "#1C1C1C",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    alignItems: "center",
  },
  measureItem: {
    flex: 1,
    alignItems: "center",
  },
  measureValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  measureLabel: {
    fontSize: 11,
    color: "#555",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  measureDivider: {
    width: 1,
    height: 36,
    backgroundColor: "#2A2A2A",
  },

  // Stat bars
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#555",
    width: 32,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    width: 28,
    textAlign: "right",
  },
  statBar: {
    flex: 1,
    height: 5,
    backgroundColor: "#222",
    borderRadius: 3,
    overflow: "hidden",
  },
  statFill: {
    height: "100%",
    backgroundColor: "#FF6B35",
    borderRadius: 3,
  },

  // Description box
  descBox: {
    marginTop: 14,
    backgroundColor: "#1A1A1A",
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    minHeight: 48,
    justifyContent: "center",
  },
  descText: {
    fontSize: 13,
    color: "#BBBBBB",
    lineHeight: 20,
    fontStyle: "italic",
  },

  // View Details button
  detailsBtn: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#1A1A1A",
  },
  detailsBtnText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
});
