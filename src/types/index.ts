export type BusinessDomainType = 
  | 'real_estate' 
  | 'healthcare' 
  | 'wholesale' 
  | 'retail' 
  | 'automotive';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  is_active?: boolean;
  domain_type?: BusinessDomainType;
  primary_domain?: BusinessDomainType | string;
  status?: string;
  whatsapp_number?: string;
  phone_number?: string;
  plan?: string;
  created_at?: string;
  active_agents_count?: number;
  monthly_usage_percent?: number;
  members_count?: number;
}

export type DomainStatus = 'active' | 'available' | 'coming_soon';

export interface DomainMeta {
  id: BusinessDomainType;
  name: string;
  display_name: string;
  description: string;
  icon: string;
  status: DomainStatus;
  entity_type: string;
  supported_workflows: string[];
  associated_tenants: number;
  sample_prompt_urdu: string;
  sample_prompt_english: string;
}

export interface FieldDefinition {
  id: string;
  tenant_id?: string;
  domain: string;
  entity_type: string;
  name: string;
  label: string;
  field_type: 'string' | 'number' | 'boolean' | 'select' | 'text';
  is_required: boolean;
  is_system: boolean;
  options?: string[];
  validation_rules?: Record<string, any>;
  default_value?: any;
  display_order: number;
}

export interface PropertyItem {
  id: string;
  tenant_id: string;
  title: string;
  description?: string;
  price: number;
  area: string;
  property_type: string;
  location?: string;
  bedrooms?: number;
  bathrooms?: number;
  status: 'draft' | 'active' | 'under_offer' | 'sold' | 'archived';
  custom_fields?: Record<string, any>;
  created_at?: string;
}

export interface WholesaleItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  unit_price: number;
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  supplier: string;
  last_updated: string;
}

export interface AIAgent {
  id: string;
  name: string;
  tenant_id: string;
  tenant_name: string;
  domain: BusinessDomainType;
  agent_type: 'Buyer / Client Agent' | 'Dealer / Operator Agent' | 'Inventory Agent' | 'Clinic Coordinator' | 'Order Taker';
  status: 'active' | 'idle' | 'offline';
  model_tier: 'Tier 1: Local QLoRA SLM' | 'Tier 2: Groq Cloud' | 'Deterministic FSM';
  messages_processed: number;
  avg_latency_ms: number;
  last_active: string;
  phone_connected: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  sender_name: string;
  text: string;
  timestamp: string;
  is_voice?: boolean;
  voice_duration_sec?: number;
  language?: 'Roman Urdu' | 'English' | 'Urdu';
  intent_data?: {
    intent: string;
    confidence: number;
    tier: string;
    slots: Record<string, any>;
    mcp_tool_executed?: string;
  };
}

export interface ConversationThread {
  id: string;
  tenant_id: string;
  tenant_name: string;
  customer_phone: string;
  customer_name: string;
  domain: BusinessDomainType;
  last_message: string;
  last_timestamp: string;
  unread_count: number;
  status: 'active' | 'resolved' | 'human_takeover';
  assigned_agent_id: string;
  messages: ChatMessage[];
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  tenant_name: string;
  event_type: 
    | 'PROPERTY_ADDED_WA' 
    | 'PRODUCT_QUANTITY_UPDATED' 
    | 'INQUIRY_RECEIVED' 
    | 'DEALER_CONFIRMED' 
    | 'VISIT_BOOKED' 
    | 'AI_EXTRACTION_SUCCESS' 
    | 'FALLBACK_TRIGGERED';
  domain: BusinessDomainType;
  description: string;
  status: 'success' | 'warning' | 'error' | 'info';
  user_or_agent: string;
}

export interface HybridMemoryMetrics {
  service: string;
  timestamp: string;
  token_budget_total: number;
  layers: {
    workflow_state_tokens: number;
    recent_messages_tokens: number;
    durable_preferences_tokens: number;
  };
  hit_rates: {
    redis_cache: number;
    postgres_durable: number;
    fast_path_zero_cost: number;
  };
  inference_tiers: {
    tier1_ollama_local_count: number;
    tier1_avg_latency_ms: number;
    tier2_groq_cloud_count: number;
    tier2_avg_latency_ms: number;
    tier3_regex_safety_count: number;
    tier3_avg_latency_ms: number;
  };
  system_health: {
    backend_api: boolean;
    database_postgres: boolean;
    redis_hybrid_memory: boolean;
    whatsapp_cloud_webhook: boolean;
    qdrant_vector_rag: boolean;
  };
}

