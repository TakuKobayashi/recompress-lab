import { Context, Reader, isActionsAssertion } from '@contentauth/c2pa-node';
import type { DetectionResult } from './types';

const contentHashes = /^assertion\.(?:dataHash|bmffHash|boxesHash|collectionHash)\.mismatch$/;
const aiOrigin =
  /^https?:\/\/cv\.iptc\.org\/newscodes\/digitalsourcetype\/trainedAlgorithmicMedia\/?$/;
const aiComposite =
  /^https?:\/\/cv\.iptc\.org\/newscodes\/digitalsourcetype\/composite(?:d)?WithTrainedAlgorithmicMedia\/?$/;
const editingActions = new Set([
  'c2pa.edited',
  'c2pa.placed',
  'c2pa.removed',
  'c2pa.cropped',
  'c2pa.resized',
  'c2pa.color_adjustments',
  'c2pa.filtered',
  'c2pa.retouching',
]);

type Action = { action: string; digitalSourceType?: string; softwareAgent?: string };
export type C2paDetails = {
  status: 'no_embedded_manifest' | 'verified' | 'unavailable';
  reason?: string;
  validationState?: string | null;
  signatureValid?: boolean | null;
  signerTrusted?: boolean;
  hashMismatch?: boolean;
  signatureMismatch?: boolean;
  manifest?: string;
  issuer?: string | null;
  actions?: Action[];
  ingredients?: number;
  edited?: boolean;
  aiInvolved?: boolean;
  confirmed?: { tampered: boolean; aiGenerated: boolean };
  statusCodes?: string[];
};

const offlineVerification = {
  verifyAfterReading: true,
  verifyTrust: true,
  remoteManifestFetch: false,
  ocspFetch: false,
};
const defaultContext = new Context({ verify: offlineVerification });

export async function c2paDetector(
  image: Buffer,
  mimeType: string,
  trustAnchors?: string
): Promise<DetectionResult<C2paDetails>> {
  if (trustAnchors !== undefined && !trustAnchors.startsWith('-----BEGIN CERTIFICATE-----')) {
    throw new Error('C2PA trustAnchors must be local PEM certificate contents.');
  }
  try {
    const context = trustAnchors
      ? new Context({ verify: offlineVerification, trust: { trustAnchors } })
      : defaultContext;
    const reader = await Reader.fromAsset({ buffer: image, mimeType }, context);
    if (!reader?.isEmbedded()) {
      return { score: 0, skipped: true, details: { status: 'no_embedded_manifest' } };
    }
    const store = reader.json();
    const label = store.active_manifest ?? undefined;
    const active = label ? store.manifests?.[label] : undefined;
    const actions: Action[] = [];
    for (const assertion of active?.assertions ?? []) {
      if (!isActionsAssertion(assertion)) continue;
      for (const action of assertion.data.actions) {
        if (!action || typeof action.action !== 'string') continue;
        const fields = action as Record<string, unknown>;
        const source = fields.digitalSourceType;
        const agent = fields.softwareAgent;
        actions.push({
          action: action.action,
          digitalSourceType: typeof source === 'string' ? source : undefined,
          softwareAgent:
            typeof agent === 'string'
              ? agent
              : agent &&
                  typeof agent === 'object' &&
                  'name' in agent &&
                  typeof agent.name === 'string'
                ? agent.name
                : undefined,
        });
      }
    }
    const validation = store.validation_results?.activeManifest;
    const success = validation?.success.map(({ code }) => code) ?? [];
    const failure = (
      validation?.failure ??
      store.validation_status?.filter(
        (entry) => !entry.url || (label && entry.url.includes(`/c2pa/${label}/`))
      ) ??
      []
    ).map(({ code }) => code);
    const statusCodes = [
      ...new Set([
        ...success,
        ...(validation?.informational ?? []).map(({ code }) => code),
        ...failure,
      ]),
    ];
    const hashMismatch = failure.some((code) => contentHashes.test(code));
    const signatureMismatch = failure.includes('claimSignature.mismatch');
    const signerTrusted = store.validation_state === 'Trusted' && !!active;
    const aiGenerated = actions.some(
      (action) => action.action === 'c2pa.created' && aiOrigin.test(action.digitalSourceType ?? '')
    );
    const aiEdited = actions.some((action) => aiComposite.test(action.digitalSourceType ?? ''));
    const edited = aiEdited || actions.some(({ action }) => editingActions.has(action));
    const confirmed = {
      tampered: hashMismatch || signatureMismatch,
      aiGenerated: signerTrusted && aiGenerated,
    };
    return {
      score: confirmed.tampered || confirmed.aiGenerated || (signerTrusted && edited) ? 1 : 0,
      details: {
        status: 'verified',
        validationState: store.validation_state,
        signatureValid: signatureMismatch
          ? false
          : success.includes('claimSignature.validated')
            ? true
            : null,
        signerTrusted,
        hashMismatch,
        signatureMismatch,
        manifest: label,
        issuer: active?.signature_info?.issuer,
        actions,
        ingredients: active?.ingredients?.length ?? 0,
        edited,
        aiInvolved: aiGenerated || aiEdited,
        confirmed,
        statusCodes,
      },
    };
  } catch (error) {
    return {
      score: 0,
      skipped: true,
      details: {
        status: 'unavailable',
        reason: error instanceof Error ? error.message : String(error),
      },
    };
  }
}
