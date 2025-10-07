import {
  Address,
  AppearanceParams,
  BillingDetails,
  EmbeddedPaymentElementConfiguration,
  IntentConfiguration,
  IntentCreationCallbackParams,
  PaymentMethod,
  RowStyle,
  useEmbeddedPaymentElement
} from '@stripe/stripe-react-native';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../Config';

interface PaymentElementViewProps {
  intentConfig: IntentConfiguration | null;
  elementConfig: EmbeddedPaymentElementConfiguration | null;
}

function PaymentElementView({ intentConfig, elementConfig }: PaymentElementViewProps) {
  const [loading, setLoading] = React.useState(false);

  const {
    embeddedPaymentElementView,
    paymentOption,
    confirm,
    clearPaymentOption,
    loadingError,
    isLoaded,
  } = useEmbeddedPaymentElement(intentConfig!, elementConfig!);

  const handlePay = React.useCallback(async () => {
    setLoading(true);
    const result = await confirm();
    if (result.status === 'completed')
      Alert.alert('Success', 'Payment confirmed successfully!');
    else if (result.status === 'failed')
      Alert.alert('Error', `Payment failed: ${result.error.message}`);
    else Alert.alert('Cancelled', 'Payment was cancelled');
    setLoading(false);
  }, [confirm]);

  const handleClear = React.useCallback(() => {
    clearPaymentOption();
  }, [clearPaymentOption]);

  return (
    <View style={styles.container}>
      {/* Loading Status */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          Payment Form Status: {isLoaded ? 'Loaded ✅' : 'Loading...'}
        </Text>
      </View>

      {/* Error Display */}
      {loadingError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Failed to load payment form:</Text>
          <Text style={styles.errorText}>{loadingError.message}</Text>
        </View>
      )}

      {/* Payment Element */}
      <View>
        {isLoaded && embeddedPaymentElementView}
      </View>
      {/* Loading Indicator */}
      {!loadingError && !isLoaded && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#635BFF" />
          <Text style={styles.loadingText}>Loading payment methods...</Text>
        </View>
      )}

      {/* Selected Payment Option Display */}
      <View style={styles.selectedOptionContainer}>
        <Text style={styles.selectedOptionTitle}>Selected Payment Option:</Text>
        <View style={styles.selectedOptionRow}>
          {paymentOption?.image && (
            <Image
              source={{ uri: `data:image/png;base64,${paymentOption.image}` }}
              style={styles.paymentOptionImage}
              resizeMode="contain"
            />
          )}
          <Text style={styles.selectedOptionText}>
            {paymentOption?.label ?? 'No option selected'}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <Text
          style={[styles.payButton, !paymentOption && styles.disabledButton]}
          onPress={paymentOption ? handlePay : undefined}
        >
          {loading ? 'Processing...' : 'Pay $60.99'}
        </Text>

        <Text
          style={[styles.clearButton, !paymentOption && styles.disabledButton]}
          onPress={paymentOption ? handleClear : undefined}
        >
          Clear Selection
        </Text>
      </View>
    </View>
  );
}

export default function EmbeddedPaymentScreen() {
  const [intentConfig, setIntentConfig] = React.useState<IntentConfiguration | null>(null);
  const [elementConfig, setElementConfig] = React.useState<EmbeddedPaymentElementConfiguration | null>(null);
  const [isInitializing, setIsInitializing] = React.useState(true);

  const fetchPaymentSheetParams = async () => {
    const response = await fetch(`${API_URL}/payment-sheet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_key_type: 'legacy_ephemeral_key' }),
    });
    const json = await response.json();
    return { customer: json.customer, clientSecretKey: json.ephemeralKey };
  };

  const initialize = React.useCallback(async () => {
    try {
      setIsInitializing(true);
      const { customer } = await fetchPaymentSheetParams();

      // Demo billing details
      const address: Address = {
        city: 'San Francisco',
        country: 'US',
        line1: '510 Townsend St.',
        line2: 'Suite 123',
        postalCode: '94102',
        state: 'CA',
      };
      const billingDetails: BillingDetails = {
        name: 'Jane Doe',
        email: 'demo@stripe.com',
        phone: '555-555-5555',
        address,
      };

      // Appearance configuration with modern styling
      const appearance: AppearanceParams = {
        colors: {
          light: {
            primary: '#635BFF',
            background: '#FFFFFF',
            componentBackground: '#F6F9FC',
            componentBorder: '#E3E8EE',
            componentDivider: '#E3E8EE',
            primaryText: '#32325D',
            secondaryText: '#8B929E',
            componentText: '#32325D',
            placeholderText: '#8B929E',
            icon: '#8B929E',
            error: '#DF1B41',
          },
          dark: {
            primary: '#635BFF',
            background: '#1A1B23',
            componentBackground: '#262730',
            componentBorder: '#3C4043',
            componentDivider: '#3C4043',
            primaryText: '#FFFFFF',
            secondaryText: '#A8ADB7',
            componentText: '#FFFFFF',
            placeholderText: '#A8ADB7',
            icon: '#A8ADB7',
            error: '#DF1B41',
          },
        },
        shapes: {
          borderRadius: 12,
          borderWidth: 1,
        },
        primaryButton: {
          shapes: {
            borderRadius: 8,
            borderWidth: 0,
          },
        },
        embeddedPaymentElement: {
          row: {
            style: RowStyle.FloatingButton,
          },
        },
      };

      const elementConfig: EmbeddedPaymentElementConfiguration = {
        merchantDisplayName: 'Stripe Expo Demo',
        returnURL: 'stripe-example://stripe-redirect',
        customerId: customer,
        defaultBillingDetails: billingDetails,
        appearance,
      };

      const intentConfig: IntentConfiguration = {
        confirmHandler: async (
          paymentMethod: PaymentMethod.Result,
          _save,
          callback: (res: IntentCreationCallbackParams) => void
        ) => {
          const resp = await fetch(`${API_URL}/payment-intent-for-payment-sheet`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              paymentMethodId: paymentMethod.id,
              customerId: customer,
            }),
          });
          const { clientSecret, error } = await resp.json();
          if (error) {
            callback({
              error: {
                code: 'Failed',
                message: error.raw?.message || 'Payment failed',
                localizedMessage: error.raw?.message || 'Payment failed',
              },
            });
          } else {
            callback({ clientSecret });
          }
        },
        mode: { amount: 6099, currencyCode: 'USD' },
        paymentMethodTypes: ['card', 'klarna', 'cashapp'],
      };

      setElementConfig(elementConfig);
      setIntentConfig(intentConfig);
    } catch (error) {
      console.error('Failed to initialize payment element:', error);
      Alert.alert('Error', 'Failed to initialize payment element');
    } finally {
      setIsInitializing(false);
    }
  }, []);

  React.useEffect(() => {
    initialize();
  }, [initialize]);

  if (isInitializing) {
    return (
      <SafeAreaView style={styles.initializingContainer}>
        <ActivityIndicator size="large" color="#635BFF" />
        <Text style={styles.initializingText}>Initializing Stripe...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Stripe Embedded Payment Element</Text>
          <Text style={styles.subtitle}>
            Powered by Expo 54 & React Native
          </Text>
        </View>

        <PaymentElementView
          elementConfig={elementConfig}
          intentConfig={intentConfig}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F9FC',
  },
  scrollView: {
    flex: 1,
  },
  initializingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6F9FC',
  },
  initializingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8B929E',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#32325D',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#8B929E',
    marginTop: 8,
    textAlign: 'center',
  },
  container: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  statusContainer: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C62828',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#C62828',
  },
  paymentElement: {
    marginBottom: 16,
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8B929E',
  },
  selectedOptionContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E3E8EE',
  },
  selectedOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#32325D',
    marginBottom: 12,
  },
  selectedOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentOptionImage: {
    width: 40,
    height: 25,
    marginRight: 12,
  },
  selectedOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#32325D',
    flex: 1,
  },
  buttonContainer: {
    gap: 12,
  },
  payButton: {
    backgroundColor: '#635BFF',
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  clearButton: {
    backgroundColor: '#FFFFFF',
    color: '#635BFF',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#635BFF',
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
});

