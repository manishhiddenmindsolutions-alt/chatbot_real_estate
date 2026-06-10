/**
 * Service to communicate with the n8n Real Estate Agent Webhook
 */

const WEBHOOK_URL = 'https://n8n.propwiseai.in/webhook/b45458dd-c747-4c7a-af6c-25cffc1eee41';


export interface Property {
  'Property ID': string;
  Location: string;
  'Property Type': string;
  Bedrooms: number;
  Bathrooms: number;
  'Area (Sq Ft)': number;
  'Price (₹)': number;
  'Owner Name': string;
  Phone: number;
  Status: string;
}

export interface WebhookResponse {
  text: string;
  properties?: Property[];
  error?: boolean;
}

/**
 * Generate unique session ID for the real estate session
 */
export const generateSessionId = (): string => {
  return 'hms_session_' + Math.random().toString(36).substring(2, 15);
};

/**
 * Robustly parses n8n webhook response
 */
export function parseWebhookReply(rawData: any): WebhookResponse {
  if (!rawData) {
    return { text: "I did not receive any response from the property advisor. Please try again." };
  }

  // 1. If rawData is an object, and has "output"
  let outputField = '';
  if (typeof rawData === 'object' && rawData !== null) {
    if ('output' in rawData) {
      outputField = rawData.output;
    } else if ('message' in rawData) {
      outputField = rawData.message;
    } else if ('text' in rawData) {
      outputField = rawData.text;
    } else {
      // Stringify the object if no standard output field is present
      outputField = JSON.stringify(rawData);
    }
  } else if (typeof rawData === 'string') {
    outputField = rawData;
  } else {
    outputField = String(rawData);
  }

  const trimmedOutput = outputField.trim();

  // 2. Check if outputField is a stringified JSON
  if (
    (trimmedOutput.startsWith('{') && trimmedOutput.endsWith('}')) || 
    (trimmedOutput.startsWith('[') && trimmedOutput.endsWith(']'))
  ) {
    try {
      const parsedOutput = JSON.parse(trimmedOutput);
      
      // Check if this parsed output is the properties payload
      if (parsedOutput && typeof parsedOutput === 'object') {
        const message = parsedOutput.message || parsedOutput.text || "Here are the matching properties:";
        
        // Extract properties list
        let propertiesList: Property[] = [];
        if (parsedOutput.data && Array.isArray(parsedOutput.data.properties)) {
          propertiesList = parsedOutput.data.properties;
        } else if (Array.isArray(parsedOutput.properties)) {
          propertiesList = parsedOutput.properties;
        } else if (Array.isArray(parsedOutput.data)) {
          propertiesList = parsedOutput.data;
        }

        if (propertiesList.length > 0) {
          return {
            text: message,
            properties: propertiesList
          };
        }
        
        // If it's a parsed JSON object but doesn't have a properties list, check if it has normal text
        if (parsedOutput.message || parsedOutput.text) {
          return { text: parsedOutput.message || parsedOutput.text };
        }
      }
    } catch (e) {
      // Parsing failed, treat as standard plain text dialog
    }
  }

  // 3. Fallback: Clean outer quotes if any, and return as plain text response
  let cleanedText = trimmedOutput;
  if (cleanedText.startsWith('"') && cleanedText.endsWith('"')) {
    cleanedText = cleanedText.slice(1, -1).trim();
  }

  return { text: cleanedText };
}

/**
 * Send query to the n8n PropWise AI Agent
 */
export async function sendMessageToAgent(
  message: string,
  sessionId: string
): Promise<WebhookResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 90000); // 90 seconds timeout for n8n execution

  try {
    const payload = {
      message,
      sessionId
    };

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Server returned status code ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    let data: any;

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const rawText = await response.text();
      try {
        data = JSON.parse(rawText);
      } catch {
        data = rawText;
      }
    }

    return parseWebhookReply(data);

  } catch (error: any) {
    clearTimeout(timeoutId);
    console.error('Error calling PropWise Webhook:', error);

    const isTimeout = error.name === 'AbortError';
    const errorMsg = isTimeout
      ? `### ⏰ Connection Timeout

I was unable to retrieve property details from our network in time.

• Reason: The PropWise search webhook took longer than 90 seconds to respond.
• Solution: Please try submitting a simpler prompt or retry in a few moments.`
      : `### ⚠️ Connection Offline

I could not connect to the PropWise Agent webhook.

• Reason: The background n8n webhook might be currently down or experiencing high traffic.
• Solution: Please verify your internet connection or webhook settings.`;

    return {
      text: errorMsg,
      error: true
    };
  }
}
