import { Prisma } from '@prisma/client';
import { BadRequestError, NotFoundError } from '@/backend/utils/appError';
import policyRepository from '../repositories/policy.repository';

const PUBLIC_POLICY_MAP = {
  terms: {
    policyId: 1,
    fallbackTitle: 'Términos y Condiciones de Uso',
  },
  privacy: {
    policyId: 2,
    fallbackTitle: 'Política de Privacidad',
  },
  cookies: {
    policyId: 3,
    fallbackTitle: 'Política de Cookies',
  },
} as const;

export type PublicPolicyKey = keyof typeof PUBLIC_POLICY_MAP;

function isPublicPolicyKey(key: string): key is PublicPolicyKey {
  return Object.hasOwn(PUBLIC_POLICY_MAP, key);
}

const policyService = {
  async getPublicPolicy(rawKey: string) {
    const key = rawKey.trim();
    if (!isPublicPolicyKey(key)) {
      throw new NotFoundError('Documento legal no encontrado.');
    }

    const { policyId, fallbackTitle } = PUBLIC_POLICY_MAP[key];
    const policy =
      (await policyRepository.getPublicPolicyById(policyId)) ??
      (await policyRepository.getPublicPolicyByTitle(fallbackTitle));

    if (!policy) {
      throw new NotFoundError('Documento legal no encontrado.');
    }

    return policy;
  },

  async getPolicyByTitle(title: string) {
    const policy = await policyRepository.getPolicyByTitle(title);
    if (!policy) {
      throw new NotFoundError('Documento legal no encontrado.');
    }
    return policy;
  },

  async getLatestPolicy() {
    const policy = await policyRepository.getLatestPolicy();
    if (!policy) {
      throw new NotFoundError('No se encontraron políticas.');
    }
    return policy;
  },

  async updatePolicy(data: { policyId: number; content: Prisma.InputJsonValue }) {
    if (!data.policyId || data.content === undefined || data.content === null) {
      throw new BadRequestError('ID de política y contenido son requeridos.');
    }
    return policyRepository.updatePolicy(data);
  },
};

export default policyService;
