
#include <Wire.h>
#include <SparkFun_MMA8452Q.h>
#include <math.h>

#define PINO_LDR 19
#define SDA_MMA 21
#define SCL_MMA 22

MMA8452Q acelerometro;

bool mma8452OK = false;
bool quedaDetectada = false;
bool primeiraLeitura = true;

float yAnterior = 0;

const float LIMITE_MUDANCA_Y = 0.7;  
const unsigned long TEMPO_RESET_QUEDA = 5000;

unsigned long tempoUltimaQueda = 0;

int ultimoEstadoLDR = -1;

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("SENIORGUARD_INICIANDO");

  pinMode(PINO_LDR, INPUT);

  Wire.begin(SDA_MMA, SCL_MMA);
  mma8452OK = acelerometro.begin();

  if (mma8452OK) {
    Serial.println("MMA8452Q_OK");
  } else {
    Serial.println("ERRO_MMA8452Q");
  }

  Serial.println("LDR_OK");
  Serial.println("MONITORAMENTO_ATIVO");
}


void verificarLDR() {
  int estado = digitalRead(PINO_LDR);

  if (estado != ultimoEstadoLDR) {
    if (estado == LOW) {
      Serial.println("LUMINOSIDADE_NORMAL");
    } else {
      Serial.println("LUMINOSIDADE_BAIXA");
    }

    ultimoEstadoLDR = estado;
  }
}


void verificarQueda() {
  if (mma8452OK && acelerometro.available()) {
    acelerometro.read();

    float yAtual = acelerometro.getCalculatedY();

    if (primeiraLeitura) {
      yAnterior = yAtual;
      primeiraLeitura = false;
    } else {
      float mudancaY = fabs(yAtual - yAnterior);

      if (!quedaDetectada &&
          mudancaY >= LIMITE_MUDANCA_Y) {

        quedaDetectada = true;
        tempoUltimaQueda = millis();

        Serial.println("QUEDA_DETECTADA");

        Serial.print("Y_ANTERIOR_G=");
        Serial.println(yAnterior, 2);

        Serial.print("Y_ATUAL_G=");
        Serial.println(yAtual, 2);

        Serial.print("VARIACAO_Y_G=");
        Serial.println(mudancaY, 2);
      }

      yAnterior = yAtual;
    }
  }

  if (quedaDetectada &&
      millis() - tempoUltimaQueda >= TEMPO_RESET_QUEDA) {

    quedaDetectada = false;
    primeiraLeitura = true;

    Serial.println("MONITORAMENTO_REATIVADO");
  }
}

void loop() {
  verificarLDR();
  verificarQueda();

  delay(10);
}
