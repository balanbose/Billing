import { useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import type { ScreenName } from "@ice-cream-pos/shared-types";

const products = [
  ["🍦", "Classic Cone", "Vanilla", "₹80"],
  ["🍫", "Chocolate Cup", "Chocolate", "₹95"],
  ["🍓", "Berry Sundae", "Strawberry", "₹120"],
  ["🌿", "Mint Scoop", "Mint", "₹85"],
] as const;

export default function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [screen, setScreen] = useState<ScreenName>("billing");
  const [cartCount, setCartCount] = useState(0);
  const [notice, setNotice] = useState("");

  if (!signedIn) return (
    <SafeAreaView style={styles.login}>
      <View style={styles.loginCard}>
        <View style={styles.brand}><Text style={styles.brandText}>MG</Text></View>
        <Text style={styles.title}>My Green Basket</Text><Text style={styles.subtitle}>Ice Cream POS</Text>
        <TextInput style={styles.input} defaultValue="EMP-102" />
        <TextInput style={styles.input} secureTextEntry defaultValue="password" />
        <TouchableOpacity style={styles.primary} onPress={() => setSignedIn(true)}><Text style={styles.primaryText}>Sign in</Text></TouchableOpacity>
        <Text style={styles.helper}>Secure employee access</Text>
      </View>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.app}>
      <View style={styles.header}><Text style={styles.headerTitle}>{screen === "billing" ? "New sale" : screen === "dashboard" ? "Dashboard" : "Employees & roles"}</Text><Text style={styles.headerSub}>Central · Asha Kumar</Text></View>
      {notice ? <TouchableOpacity style={styles.notice} onPress={() => setNotice("")}><Text>{notice}</Text></TouchableOpacity> : null}
      <ScrollView contentContainerStyle={styles.content}>
        {screen === "billing" && <View style={styles.grid}>{products.map(([icon,name,flavour,price]) => (
          <TouchableOpacity key={name} style={styles.product} onPress={() => setCartCount((count) => count + 1)}>
            <Text style={styles.emoji}>{icon}</Text><Text style={styles.productName}>{name}</Text><Text style={styles.muted}>{flavour}</Text><Text style={styles.price}>{price}</Text>
          </TouchableOpacity>
        ))}</View>}
        {screen === "billing" && <View style={styles.bill}><Text style={styles.sectionTitle}>Current bill</Text><Text style={styles.muted}>{cartCount} item(s)</Text><TouchableOpacity style={[styles.primary, !cartCount && styles.disabled]} disabled={!cartCount} onPress={() => { setCartCount(0); setNotice("Sale completed and queued for sync"); }}><Text style={styles.primaryText}>Take payment</Text></TouchableOpacity></View>}
        {screen === "dashboard" && <View>{[
          ["Today's sales","₹48,250","+12.4%"],["Bills","186","+8.1%"],["Low stock","7","Needs attention"]
        ].map(([label,value,note]) => <View key={label} style={styles.metric}><Text style={styles.muted}>{label}</Text><Text style={styles.metricValue}>{value}</Text><Text style={styles.good}>{note}</Text></View>)}</View>}
        {screen === "employees" && <View>{[
          ["Asha Kumar","Cashier","Central","Active"],["Ravi Menon","Manager","Central","Active"],["Leena Paul","Cashier","Beach Road","Inactive"]
        ].map(([name,role,branch,status]) => <View style={styles.employee} key={name}><Text style={styles.employeeName}>{name}</Text><Text style={styles.muted}>{role} · {branch} · {status}</Text></View>)}</View>}
      </ScrollView>
      <View style={styles.nav}>{(["billing","dashboard","employees"] as ScreenName[]).map((item) => <TouchableOpacity key={item} style={[styles.navButton, screen === item && styles.navActive]} onPress={() => setScreen(item)}><Text style={screen === item ? styles.navTextActive : styles.navText}>{item === "billing" ? "Billing" : item === "dashboard" ? "Dashboard" : "Team"}</Text></TouchableOpacity>)}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app:{flex:1,backgroundColor:"#f4f7f5"}, login:{flex:1,backgroundColor:"#eaf5ef",justifyContent:"center"}, loginCard:{margin:24,padding:28,backgroundColor:"white",borderRadius:24},
  brand:{width:58,height:58,borderRadius:18,backgroundColor:"#177a57",alignItems:"center",justifyContent:"center",alignSelf:"center"},brandText:{color:"white",fontWeight:"800"},
  title:{fontSize:24,fontWeight:"800",textAlign:"center",marginTop:18},subtitle:{textAlign:"center",color:"#718078",marginBottom:24},input:{borderWidth:1,borderColor:"#ccd9d2",borderRadius:10,padding:12,marginBottom:12},
  primary:{backgroundColor:"#177a57",borderRadius:10,padding:14,alignItems:"center"},primaryText:{color:"white",fontWeight:"700"},helper:{textAlign:"center",color:"#85958d",marginTop:14},
  header:{padding:18,backgroundColor:"white",borderBottomWidth:1,borderBottomColor:"#e2e8e4"},headerTitle:{fontSize:24,fontWeight:"800",color:"#17352a"},headerSub:{color:"#75857d",marginTop:4},
  notice:{backgroundColor:"#daf5e8",padding:12},content:{padding:16,paddingBottom:90},grid:{flexDirection:"row",flexWrap:"wrap",gap:12},
  product:{width:"47%",backgroundColor:"white",borderRadius:16,padding:14,borderWidth:1,borderColor:"#e1e7e3"},emoji:{fontSize:32},productName:{fontWeight:"700",marginTop:8},muted:{color:"#819087"},price:{color:"#177a57",fontWeight:"800",marginTop:8},
  bill:{backgroundColor:"white",borderRadius:16,padding:16,marginTop:16},sectionTitle:{fontSize:18,fontWeight:"800"},disabled:{opacity:.45},
  metric:{backgroundColor:"white",borderRadius:14,padding:18,marginBottom:12},metricValue:{fontSize:26,fontWeight:"800",marginVertical:4},good:{color:"#177a57"},
  employee:{backgroundColor:"white",borderRadius:12,padding:16,marginBottom:10},employeeName:{fontWeight:"800"},
  nav:{position:"absolute",bottom:0,left:0,right:0,height:68,backgroundColor:"white",borderTopWidth:1,borderTopColor:"#dde5e0",flexDirection:"row"},navButton:{flex:1,alignItems:"center",justifyContent:"center"},navActive:{borderTopWidth:3,borderTopColor:"#177a57"},navText:{color:"#75857d"},navTextActive:{color:"#177a57",fontWeight:"800"}
});
