// src/data/providerBrands.ts
// Display names for the domains in src/extension/data/providerRules.json
// (homepage provider row). Several domains can belong to one brand; the row
// shows each brand once. A domain without an entry here is shown as-is.
// logo: key in src/data/providerLogos.ts (generated); no key = text only.

export interface ProviderBrand {
    name: string;
    logo?: string;
}

export const PROVIDER_BRANDS: Record<string, ProviderBrand> = {
    'apple.com': { name: 'Apple', logo: 'apple' },
    'icloud.com': { name: 'iCloud', logo: 'icloud' },
    'paypal.com': { name: 'PayPal', logo: 'paypal' },
    'adobe.com': { name: 'Adobe' },
    'live.com': { name: 'Microsoft' },
    'microsoftonline.com': { name: 'Microsoft' },
    'amazon.com': { name: 'Amazon' },
    'amazon.de': { name: 'Amazon' },
    'postfinance.ch': { name: 'PostFinance' },
    'ubs.com': { name: 'UBS' },
    'raiffeisen.ch': { name: 'Raiffeisen' },
    'sbb.ch': { name: 'SBB' },
    'swisscom.ch': { name: 'Swisscom' },
    'chase.com': { name: 'Chase', logo: 'chase' }
};

/** Unique brands for a list of rule domains, in ruleset order. */
export function brandsForDomains(domains: string[]): ProviderBrand[] {
    const seen = new Set<string>();
    const brands: ProviderBrand[] = [];
    for (const domain of domains) {
        const brand = PROVIDER_BRANDS[domain] || { name: domain };
        if (seen.has(brand.name)) continue;
        seen.add(brand.name);
        brands.push(brand);
    }
    return brands;
}
