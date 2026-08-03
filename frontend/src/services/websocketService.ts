class WebSocketService {
  private socket: WebSocket | null = null;
  private listeners: Array<(data: any) => void> = [];

  connect(userId: string) {
    const wsUrl = import.meta.env.VITE_WS_URL || `ws://localhost:8080/ws?userId=${userId}`;
    
    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('WebSocket Connected to CivicVision Backend');
      };

      this.socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          this.listeners.forEach((listener) => listener(payload));
        } catch (e) {
          console.error('Failed to parse WebSocket message', e);
        }
      };

      this.socket.onclose = () => {
        console.log('WebSocket Disconnected. Reconnecting in 3s...');
        setTimeout(() => this.connect(userId), 3000);
      };
    } catch (e) {
      console.error('WebSocket connection error:', e);
    }
  }

  subscribe(callback: (data: any) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const webSocketService = new WebSocketService();
