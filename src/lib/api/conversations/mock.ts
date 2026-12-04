import { ConversationThread } from "./schema";

export const MOCK_CONVERSATIONS_DATA: ConversationThread[] = [
  {
    id: "conv-001",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    sender_phone: "+92 300 1234567",
    sender_name: "Muhammad Usman",
    domain: "real_estate",
    status: "active",
    last_message: "5 marla plot DHA phase 5 mein add karo, demand 1.5 crore.",
    last_activity: "2m ago",
    unread_count: 1,
    messages: [
      {
        id: "m-01",
        sender: "user",
        text: "Assalam o Alaikum, 5 marla plot DHA phase 5 mein add karo, demand 1.5 crore.",
        timestamp: "10:14 AM",
        language: "Roman Urdu",
        extracted_intent: "create_property",
      },
      {
        id: "m-02",
        sender: "agent",
        text: "Walaikum Assalam Usman sb. 5 Marla Plot DHA Phase 5 demand PKR 1.5 Crore draft create kar diya gaya hai. Kya corner plot hai ya standard?",
        timestamp: "10:14 AM",
        language: "Roman Urdu",
      },
      {
        id: "m-03",
        sender: "user",
        text: "Standard plot hai, Block C, direct possession available.",
        timestamp: "10:15 AM",
        language: "Roman Urdu",
      },
      {
        id: "m-04",
        sender: "agent",
        text: "Noted! Block C, Standard, Possession status updated. Listing live ho chuki hai.",
        timestamp: "10:15 AM",
        language: "Roman Urdu",
      },
    ],
  },
  {
    id: "conv-002",
    tenant_id: "22222222-2222-2222-2222-222222222222",
    sender_phone: "+92 321 9876543",
    sender_name: "Haji Abdul Rasheed & Sons",
    domain: "wholesale",
    status: "resolved",
    last_message: "Order placed for 200 bottles Pepsi 1.5L. Invoice #W-4102 generated.",
    last_activity: "15m ago",
    unread_count: 0,
    messages: [
      {
        id: "m-10",
        sender: "user",
        text: "Pepsi 1.5 litre ki 200 bottles inventory mein add kar do.",
        timestamp: "09:45 AM",
        language: "Roman Urdu",
        extracted_intent: "add_inventory",
      },
      {
        id: "m-11",
        sender: "agent",
        text: "200 bottles Pepsi 1.5L wholesale warehouse stock mein successfully update ho gayin. Total stock: 850 units.",
        timestamp: "09:45 AM",
        language: "Roman Urdu",
      },
    ],
  },
];

export async function fetchConversationsMock(): Promise<ConversationThread[]> {
  return MOCK_CONVERSATIONS_DATA;
}

