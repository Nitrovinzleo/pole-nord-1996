import { GameState, RoomId } from '../engine/types';

const OFFLINE_HINTS: Record<RoomId, string> = {
  room1:
    "Examine tous les murs du Hall (compteur mondial, tableau zéro burn-out, pointeuse) et parle gentiment à Monsieur Rassi pour trouver les 4 chiffres du digicode.",
  room2:
    "Fouille l'atelier pour trouver le Rapport de Production et le Jouet sans visage, écoute Ronchon, puis confronte Edgar en QCM.",
  room3:
    "Souviens-toi que Contrario dit TOUJOURS l'inverse de la vérité ! Trouve les 3 éléments de la machine à café pour débloquer le Badge RH.",
  room4:
    "Consulte les 4 classeurs d'archives et interroge Solange Folichon sur le budget humain pour déduire le mot de passe du PC RH.",
  room5:
    "Examine les 4 lutins patients sur les lits puis associe leurs symptômes aux symboles de l'ordonnance murale, et n'oublie pas le Thermomètre à Magie !",
  room6:
    "Libère d'abord Randolf du vélo-générateur, puis équilibre les 5 interrupteurs du tableau électrique pour dégeler la porte du Quai Polaire.",
  room7:
    "Glisse sur le lac gelé en t'appuyant sur les rochers enneigés pour attraper la Clé du Monte-Charge, et parle à Tim-Tim et Rufus pour la Boule à Neige !",
  room8:
    "Retourne le Règlement 1896 contre le Père Noël victorien avec tes preuves + la Boule à Neige, puis libère le Flocon Magique et abroge les quotas sur le terminal.",
};

/**
 * Hybrid AI Helper: uses Google Gemini API if GEMINI_API_KEY is configured in environment,
 * and seamlessly falls back to curated in-character offline hints otherwise.
 */
export async function getContextualHint(state: GameState): Promise<string> {
  const fallback = OFFLINE_HINTS[state.currentRoom] || OFFLINE_HINTS.room1;
  try {
    const apiKey = window.poleNordApi ? await window.poleNordApi.getGeminiKey() : '';
    if (!apiKey) return fallback;

    const prompt = `Tu es l'esprit malicieux de Noël dans l'escape game satirique "PÔLE NORD 1996 : L'Usine Éteinte". Donne UN indice court (max 2 phrases, en français, sans spoiler la réponse exacte) pour Nicolas qui se trouve en ${state.currentRoom}, possède les objets [${state.inventory.join(', ')}] et les preuves [${state.clues.join(', ')}]. Indice de référence : ${fallback}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!res.ok) return fallback;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || fallback;
  } catch {
    return fallback;
  }
}
