const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/Assets-CunVNuve.js","assets/rolldown-runtime-BJX4KsWX.js","assets/SkeletonUtils-CZe9l4Nj.js","assets/BotGun--Cf-IP8i.js"])))=>i.map(i=>d[i]);
import{i as e,n as t,r as n,t as r}from"./rolldown-runtime-BJX4KsWX.js";import{$n as i,A as a,An as o,At as s,B as c,Bn as l,C as u,Cn as d,Ct as f,D as p,Dt as m,E as h,Et as g,F as _,Fn as v,Gn as y,H as b,Hn as x,I as S,In as C,J as w,K as T,Kn as E,L as D,Ln as O,M as ee,Mn as k,Mt as te,N as ne,Nn as re,O as A,Ot as ie,P as ae,Pt as oe,Q as se,Qn as ce,R as le,Rn as ue,Rt as de,S as fe,Sn as pe,St as me,T as he,Tt as ge,U as _e,Un as ve,V as ye,Vn as be,W as xe,Wn as Se,X as Ce,Y as we,Yn as Te,Z as Ee,Zn as De,_ as Oe,_n as ke,_r as Ae,_t as j,a as je,ar as Me,at as M,b as Ne,bt as Pe,c as Fe,cr as Ie,ct as N,d as P,dr as F,dt as I,er as Le,et as Re,f as ze,fr as Be,ft as Ve,g as He,gn as Ue,gr as We,gt as Ge,h as Ke,hn as qe,hr as Je,ht as Ye,i as Xe,ir as Ze,it as Qe,j as $e,jn as et,jt as tt,k as nt,kn as rt,kt as it,l as at,lr as ot,lt as st,mr as ct,mt as L,n as lt,nr as R,nt as ut,o as dt,or as ft,ot as pt,p as mt,pr as ht,pt as z,q as gt,qn as _t,r as vt,rr as yt,rt as bt,sr as xt,st as St,tr as Ct,tt as wt,u as Tt,ur as Et,ut as Dt,v as Ot,vn as kt,vt as At,w as jt,wn as Mt,wt as Nt,x as B,xn as Pt,xt as Ft,y as It,yn as Lt,yt as Rt,z as zt,zn as Bt,zt as Vt}from"./Assets-CunVNuve.js";import{n as Ht}from"./SkeletonUtils-CZe9l4Nj.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function Ut(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Wt(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Gt={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},V={common:{diffuse:{value:new B(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new I},alphaMap:{value:null},alphaMapTransform:{value:new I},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new I}},envmap:{envMap:{value:null},envMapRotation:{value:new I},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new I}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new I}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new I},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new I},normalScale:{value:new Ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new I},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new I}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new I}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new I}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new B(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new R},probesMax:{value:new R},probesResolution:{value:new R}},points:{diffuse:{value:new B(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new I},alphaTest:{value:0},uvTransform:{value:new I}},sprite:{diffuse:{value:new B(16777215)},opacity:{value:1},center:{value:new Ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new I},alphaMap:{value:null},alphaMapTransform:{value:new I},alphaTest:{value:0}}},Kt={basic:{uniforms:ct([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.fog]),vertexShader:Gt.meshbasic_vert,fragmentShader:Gt.meshbasic_frag},lambert:{uniforms:ct([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new B(0)},envMapIntensity:{value:1}}]),vertexShader:Gt.meshlambert_vert,fragmentShader:Gt.meshlambert_frag},phong:{uniforms:ct([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new B(0)},specular:{value:new B(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Gt.meshphong_vert,fragmentShader:Gt.meshphong_frag},standard:{uniforms:ct([V.common,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.roughnessmap,V.metalnessmap,V.fog,V.lights,{emissive:{value:new B(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Gt.meshphysical_vert,fragmentShader:Gt.meshphysical_frag},toon:{uniforms:ct([V.common,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.gradientmap,V.fog,V.lights,{emissive:{value:new B(0)}}]),vertexShader:Gt.meshtoon_vert,fragmentShader:Gt.meshtoon_frag},matcap:{uniforms:ct([V.common,V.bumpmap,V.normalmap,V.displacementmap,V.fog,{matcap:{value:null}}]),vertexShader:Gt.meshmatcap_vert,fragmentShader:Gt.meshmatcap_frag},points:{uniforms:ct([V.points,V.fog]),vertexShader:Gt.points_vert,fragmentShader:Gt.points_frag},dashed:{uniforms:ct([V.common,V.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Gt.linedashed_vert,fragmentShader:Gt.linedashed_frag},depth:{uniforms:ct([V.common,V.displacementmap]),vertexShader:Gt.depth_vert,fragmentShader:Gt.depth_frag},normal:{uniforms:ct([V.common,V.bumpmap,V.normalmap,V.displacementmap,{opacity:{value:1}}]),vertexShader:Gt.meshnormal_vert,fragmentShader:Gt.meshnormal_frag},sprite:{uniforms:ct([V.sprite,V.fog]),vertexShader:Gt.sprite_vert,fragmentShader:Gt.sprite_frag},background:{uniforms:{uvTransform:{value:new I},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Gt.background_vert,fragmentShader:Gt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new I}},vertexShader:Gt.backgroundCube_vert,fragmentShader:Gt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Gt.cube_vert,fragmentShader:Gt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Gt.equirect_vert,fragmentShader:Gt.equirect_frag},distance:{uniforms:ct([V.common,V.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Gt.distance_vert,fragmentShader:Gt.distance_frag},shadow:{uniforms:ct([V.lights,V.fog,{color:{value:new B(0)},opacity:{value:1}}]),vertexShader:Gt.shadow_vert,fragmentShader:Gt.shadow_frag}};Kt.physical={uniforms:ct([Kt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new I},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new I},clearcoatNormalScale:{value:new Ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new I},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new I},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new I},sheen:{value:0},sheenColor:{value:new B(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new I},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new I},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new I},transmissionSamplerSize:{value:new Ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new I},attenuationDistance:{value:0},attenuationColor:{value:new B(0)},specularColor:{value:new B(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new I},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new I},anisotropyVector:{value:new Ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new I}}]),vertexShader:Gt.meshphysical_vert,fragmentShader:Gt.meshphysical_frag};var qt={r:0,b:0,g:0},Jt=new Ve,Yt=new I;Yt.set(-1,0,0,0,1,0,0,0,1);function Xt(e,t,n,r,i,a){let s=new B(0),c=i===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function h(t){let r=!1,i=m(t);i===null?_(s,c):i&&i.isColor&&(_(i,1),r=!0);let o=e.xr.getEnvironmentBlendMode();o===`additive`?n.buffers.color.setClear(0,0,0,1,a):o===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function g(t,n){let i=m(n);i&&(i.isCubeTexture||i.mapping===306)?(u===void 0&&(u=new z(new P(1,1,1),new k({name:`BackgroundCubeMaterial`,uniforms:xt(Kt.backgroundCube.uniforms),vertexShader:Kt.backgroundCube.vertexShader,fragmentShader:Kt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),u.material.uniforms.envMap.value=i,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Jt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&u.material.uniforms.backgroundRotation.value.premultiply(Yt),u.material.toneMapped=fe.getTransfer(i.colorSpace)!==o,(d!==i||f!==i.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=i,f=i.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):i&&i.isTexture&&(l===void 0&&(l=new z(new ie(2,2),new k({name:`BackgroundMaterial`,uniforms:xt(Kt.background.uniforms),vertexShader:Kt.background.vertexShader,fragmentShader:Kt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=i,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=fe.getTransfer(i.colorSpace)!==o,i.matrixAutoUpdate===!0&&i.updateMatrix(),l.material.uniforms.uvTransform.value.copy(i.matrix),(d!==i||f!==i.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=i,f=i.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))}function _(t,r){t.getRGB(qt,Be(e)),n.buffers.color.setClear(qt.r,qt.g,qt.b,r,a)}function v(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,_(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,_(s,c)},render:h,addToRenderList:g,dispose:v}}function Zt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Qt(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function $t(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(We(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&We(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function en(e){let t=this,n=null,r=0,i=!1,a=!1,o=new m,s=new I,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var tn=4,nn=6,rn=20,an=256,on=new Nt,sn=new B,cn=null,ln=0,un=0,dn=!1,fn=new R,pn=new R,mn=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=fn}=i;cn=this._renderer.getRenderTarget(),ln=this._renderer.getActiveCubeFace(),un=this._renderer.getActiveMipmapLevel(),dn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xn(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bn(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(cn,ln,un),this._renderer.xr.enabled=dn,e.scissorTest=!1,_n(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),cn=this._renderer.getRenderTarget(),ln=this._renderer.getActiveCubeFace(),un=this._renderer.getActiveMipmapLevel(),dn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:M,minFilter:M,generateMipmaps:!1,type:gt,format:de,colorSpace:N,depthBuffer:!1},r=gn(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=gn(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=hn(r)),this._blurMaterial=yn(r,e,t),this._ggxMaterial=vn(r,e,t)}return r}_compileMaterial(e){let t=new z(new mt,e);this._renderer.compile(t,on)}_sceneToCubeUV(e,t,n,r,i){let a=new g(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(sn),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new z(new P,new L({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(sn),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;_n(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=xn()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=bn());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;_n(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,on)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-tn?n-d+tn:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,_n(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,on),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,_n(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,on)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];_n(t,3*l*(r>this._lodMax-tn?r-this._lodMax+tn:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,on)}};function hn(e){let t=[],n=[],r=e,i=e-tn+1+nn;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?pn.set(1,r,n):e===1?pn.set(-n,1,-r):e===2?pn.set(-n,r,1):e===3?pn.set(-1,r,-n):e===4?pn.set(-n,-1,r):pn.set(n,r,-1),pn.toArray(l,(e*6+t)*3)}}let u=new mt;u.setAttribute(`position`,new ze(c,3)),u.setAttribute(`outputDirection`,new ze(l,3)),n.push(new z(u,null)),r>tn&&r--}return{lodMeshes:n,sizeLods:t}}function gn(e,t,n){let r=new Me(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function _n(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function vn(e,t,n){return new k({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:an,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Sn(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function yn(e,t,n){return new k({name:`SphericalGaussianBlur`,defines:{SAMPLES:rn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Sn(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function bn(){return new k({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Sn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function xn(){return new k({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Sn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Sn(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Cn=class extends Me{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new h(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new P(5,5,5),i=new k({name:`CubemapFromEquirect`,uniforms:xt(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new z(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=M),new jt(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function wn(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Cn(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new mn(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new mn(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Tn(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Ae(`WebGLRenderer: `+e+` extension not supported.`),t}}}function En(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?y:Se)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Dn(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function On(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:Et(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function kn(e,t,n){let r=new WeakMap,i=new yt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new nt(h,p,m,u);g.type=b,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Ct(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function An(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var jn={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Mn(e,t,n,r,i,a){let o=new Me(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new mt;l.setAttribute(`position`,new ye([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new ye([0,2,0,0,2,0],2));let u=new ke({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new z(l,u),f=new Nt(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new Me(t,n,{type:gt,depthBuffer:!1,stencilBuffer:!1}),c=new Me(t,n,{type:gt,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},fe.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=jn[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var Nn=new Bt,Pn=new ne(1,1),Fn=new nt,In=new A,Ln=new h,Rn=[],zn=[],Bn=new Float32Array(16),Vn=new Float32Array(9),Hn=new Float32Array(4);function Un(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Rn[i];if(a===void 0&&(a=new Float32Array(i),Rn[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Wn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Gn(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Kn(e,t){let n=zn[t];n===void 0&&(n=new Int32Array(t),zn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function qn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Jn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Wn(n,t))return;e.uniform2fv(this.addr,t),Gn(n,t)}}function Yn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Wn(n,t))return;e.uniform3fv(this.addr,t),Gn(n,t)}}function Xn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Wn(n,t))return;e.uniform4fv(this.addr,t),Gn(n,t)}}function Zn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Wn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Gn(n,t)}else{if(Wn(n,r))return;Hn.set(r),e.uniformMatrix2fv(this.addr,!1,Hn),Gn(n,r)}}function Qn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Wn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Gn(n,t)}else{if(Wn(n,r))return;Vn.set(r),e.uniformMatrix3fv(this.addr,!1,Vn),Gn(n,r)}}function $n(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Wn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Gn(n,t)}else{if(Wn(n,r))return;Bn.set(r),e.uniformMatrix4fv(this.addr,!1,Bn),Gn(n,r)}}function er(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function tr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Wn(n,t))return;e.uniform2iv(this.addr,t),Gn(n,t)}}function nr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Wn(n,t))return;e.uniform3iv(this.addr,t),Gn(n,t)}}function rr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Wn(n,t))return;e.uniform4iv(this.addr,t),Gn(n,t)}}function ir(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ar(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Wn(n,t))return;e.uniform2uiv(this.addr,t),Gn(n,t)}}function or(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Wn(n,t))return;e.uniform3uiv(this.addr,t),Gn(n,t)}}function sr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Wn(n,t))return;e.uniform4uiv(this.addr,t),Gn(n,t)}}function cr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Pn.compareFunction=n.isReversedDepthBuffer()?518:515,a=Pn):a=Nn,n.setTexture2D(t||a,i)}function lr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||In,i)}function ur(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Ln,i)}function dr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Fn,i)}function fr(e){switch(e){case 5126:return qn;case 35664:return Jn;case 35665:return Yn;case 35666:return Xn;case 35674:return Zn;case 35675:return Qn;case 35676:return $n;case 5124:case 35670:return er;case 35667:case 35671:return tr;case 35668:case 35672:return nr;case 35669:case 35673:return rr;case 5125:return ir;case 36294:return ar;case 36295:return or;case 36296:return sr;case 35678:case 36198:case 36298:case 36306:case 35682:return cr;case 35679:case 36299:case 36307:return lr;case 35680:case 36300:case 36308:case 36293:return ur;case 36289:case 36303:case 36311:case 36292:return dr}}function pr(e,t){e.uniform1fv(this.addr,t)}function mr(e,t){let n=Un(t,this.size,2);e.uniform2fv(this.addr,n)}function hr(e,t){let n=Un(t,this.size,3);e.uniform3fv(this.addr,n)}function gr(e,t){let n=Un(t,this.size,4);e.uniform4fv(this.addr,n)}function _r(e,t){let n=Un(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function vr(e,t){let n=Un(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function yr(e,t){let n=Un(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function br(e,t){e.uniform1iv(this.addr,t)}function xr(e,t){e.uniform2iv(this.addr,t)}function Sr(e,t){e.uniform3iv(this.addr,t)}function Cr(e,t){e.uniform4iv(this.addr,t)}function wr(e,t){e.uniform1uiv(this.addr,t)}function Tr(e,t){e.uniform2uiv(this.addr,t)}function Er(e,t){e.uniform3uiv(this.addr,t)}function Dr(e,t){e.uniform4uiv(this.addr,t)}function Or(e,t,n){let r=this.cache,i=t.length,a=Kn(n,i);Wn(r,a)||(e.uniform1iv(this.addr,a),Gn(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Pn:Nn;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function kr(e,t,n){let r=this.cache,i=t.length,a=Kn(n,i);Wn(r,a)||(e.uniform1iv(this.addr,a),Gn(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||In,a[e])}function Ar(e,t,n){let r=this.cache,i=t.length,a=Kn(n,i);Wn(r,a)||(e.uniform1iv(this.addr,a),Gn(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Ln,a[e])}function jr(e,t,n){let r=this.cache,i=t.length,a=Kn(n,i);Wn(r,a)||(e.uniform1iv(this.addr,a),Gn(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Fn,a[e])}function Mr(e){switch(e){case 5126:return pr;case 35664:return mr;case 35665:return hr;case 35666:return gr;case 35674:return _r;case 35675:return vr;case 35676:return yr;case 5124:case 35670:return br;case 35667:case 35671:return xr;case 35668:case 35672:return Sr;case 35669:case 35673:return Cr;case 5125:return wr;case 36294:return Tr;case 36295:return Er;case 36296:return Dr;case 35678:case 36198:case 36298:case 36306:case 35682:return Or;case 35679:case 36299:case 36307:return kr;case 35680:case 36300:case 36308:case 36293:return Ar;case 36289:case 36303:case 36311:case 36292:return jr}}var Nr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=fr(t.type)}},Pr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Mr(t.type)}},Fr=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Ir=/(\w+)(\])?(\[|\.)?/g;function Lr(e,t){e.seq.push(t),e.map[t.id]=t}function Rr(e,t,n){let r=e.name,i=r.length;for(Ir.lastIndex=0;;){let a=Ir.exec(r),o=Ir.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Lr(n,l===void 0?new Nr(s,e,t):new Pr(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Fr(s),Lr(n,e)),n=e}}}var zr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Rr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Br(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Vr=37297,Hr=0;function Ur(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Wr=new I;function Gr(e){fe._getMatrix(Wr,fe.workingColorSpace,e);let t=`mat3( ${Wr.elements.map(e=>e.toFixed(4))} )`;switch(fe.getTransfer(e)){case st:return[t,`LinearTransferOETF`];case o:return[t,`sRGBTransferOETF`];default:return We(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Kr(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Ur(e.getShaderSource(t),r)}return i}function qr(e,t){let n=Gr(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var Jr={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Yr(e,t){let n=Jr[t];return n===void 0?(We(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Xr=new R;function Zr(){return fe.getLuminanceCoefficients(Xr),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Xr.x.toFixed(4)}, ${Xr.y.toFixed(4)}, ${Xr.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Qr(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ti).join(`
`)}function $r(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ei(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ti(e){return e!==``}function ni(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ri(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ii=/^[ \t]*#include +<([\w\d./]+)>/gm;function ai(e){return e.replace(ii,si)}var oi=new Map;function si(e,t){let n=Gt[t];if(n===void 0){let e=oi.get(t);if(e!==void 0)n=Gt[e],We(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return ai(n)}var ci=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function li(e){return e.replace(ci,ui)}function ui(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function di(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var fi={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function pi(e){return fi[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var mi={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function hi(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:mi[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var gi={302:`ENVMAP_MODE_REFRACTION`};function _i(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:gi[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var vi={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function yi(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:vi[e.combine]||`ENVMAP_BLENDING_NONE`}function bi(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function xi(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=pi(n),l=hi(n),u=_i(n),d=yi(n),f=bi(n),p=Qr(n),m=$r(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(ti).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(ti).join(`
`),_.length>0&&(_+=`
`)):(g=[di(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ti).join(`
`),_=[di(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Gt.tonemapping_pars_fragment,n.toneMapping===0?``:Yr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Gt.colorspace_pars_fragment,qr(`linearToOutputTexel`,n.outputColorSpace),Zr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(ti).join(`
`)),o=ai(o),o=ni(o,n),o=ri(o,n),s=ai(s),s=ni(s,n),s=ri(s,n),o=li(o),s=li(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=Br(i,i.VERTEX_SHADER,y),S=Br(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=Kr(i,x,`vertex`),n=Kr(i,S,`fragment`);Et(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):We(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new zr(i,h),T=ei(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,Vr)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Hr++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Si=0,Ci=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new wi(e),t.set(e,n)),n}},wi=class{constructor(e){this.id=Si++,this.code=e,this.usedTimes=0}};function Ti(e){return e===1030||e===37490||e===36285}function Ei(e,t,n,r,i,a){let o=new wt,s=new Ci,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&We(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,ee,k;if(C){let e=Kt[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),ee=e.id,k=t.id}let te=e.getRenderTarget(),ne=e.state.buffers.depth.getReversed(),re=h.isInstancedMesh===!0,A=h.isBatchedMesh===!0,ie=!!i.map,ae=!!i.matcap,oe=!!x,se=!!i.aoMap,ce=!!i.lightMap,le=!!i.bumpMap&&i.wireframe===!1,ue=!!i.normalMap,de=!!i.displacementMap,pe=!!i.emissiveMap,me=!!i.metalnessMap,he=!!i.roughnessMap,ge=i.anisotropy>0,_e=i.clearcoat>0,ve=i.dispersion>0,ye=i.retroreflectivity>0,be=i.iridescence>0,xe=i.sheen>0,Se=i.transmission>0,Ce=ge&&!!i.anisotropyMap,we=_e&&!!i.clearcoatMap,Te=_e&&!!i.clearcoatNormalMap,Ee=_e&&!!i.clearcoatRoughnessMap,De=be&&!!i.iridescenceMap,Oe=be&&!!i.iridescenceThicknessMap,ke=xe&&!!i.sheenColorMap,Ae=xe&&!!i.sheenRoughnessMap,j=!!i.specularMap,je=!!i.specularColorMap,Me=!!i.specularIntensityMap,M=Se&&!!i.transmissionMap,Ne=Se&&!!i.thicknessMap,Pe=!!i.gradientMap,Fe=!!i.alphaMap,Ie=i.alphaTest>0,N=!!i.alphaHash,P=!!i.extensions,F=0;i.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(F=e.toneMapping);let I={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:ee,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:A,batchingColor:A&&h._colorsTexture!==null,instancing:re,instancingColor:re&&h.instanceColor!==null,instancingMorph:re&&h.morphTexture!==null,outputColorSpace:te===null?e.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:fe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ie,matcap:ae,envMap:oe,envMapMode:oe&&x.mapping,envMapCubeUVHeight:S,aoMap:se,lightMap:ce,bumpMap:le,normalMap:ue,displacementMap:de,emissiveMap:pe,normalMapObjectSpace:ue&&i.normalMapType===1,normalMapTangentSpace:ue&&i.normalMapType===0,packedNormalMap:ue&&i.normalMapType===0&&Ti(i.normalMap.format),metalnessMap:me,roughnessMap:he,anisotropy:ge,anisotropyMap:Ce,clearcoat:_e,clearcoatMap:we,clearcoatNormalMap:Te,clearcoatRoughnessMap:Ee,dispersion:ve,retroreflection:ye,iridescence:be,iridescenceMap:De,iridescenceThicknessMap:Oe,sheen:xe,sheenColorMap:ke,sheenRoughnessMap:Ae,specularMap:j,specularColorMap:je,specularIntensityMap:Me,transmission:Se,transmissionMap:M,thicknessMap:Ne,gradientMap:Pe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Fe,alphaTest:Ie,alphaHash:N,combine:i.combine,mapUv:ie&&m(i.map.channel),aoMapUv:se&&m(i.aoMap.channel),lightMapUv:ce&&m(i.lightMap.channel),bumpMapUv:le&&m(i.bumpMap.channel),normalMapUv:ue&&m(i.normalMap.channel),displacementMapUv:de&&m(i.displacementMap.channel),emissiveMapUv:pe&&m(i.emissiveMap.channel),metalnessMapUv:me&&m(i.metalnessMap.channel),roughnessMapUv:he&&m(i.roughnessMap.channel),anisotropyMapUv:Ce&&m(i.anisotropyMap.channel),clearcoatMapUv:we&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:Te&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ee&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:De&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:Oe&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:ke&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:Ae&&m(i.sheenRoughnessMap.channel),specularMapUv:j&&m(i.specularMap.channel),specularColorMapUv:je&&m(i.specularColorMap.channel),specularIntensityMapUv:Me&&m(i.specularIntensityMap.channel),transmissionMapUv:M&&m(i.transmissionMap.channel),thicknessMapUv:Ne&&m(i.thicknessMap.channel),alphaMapUv:Fe&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ue||ge),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(ie||Fe),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ue===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ne,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:F,decodeVideoTexture:ie&&i.map.isVideoTexture===!0&&fe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:pe&&i.emissiveMap.isVideoTexture===!0&&fe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:P&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(P&&i.extensions.multiDraw===!0||A)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return I.vertexUv1s=c.has(1),I.vertexUv2s=c.has(2),I.vertexUv3s=c.has(3),c.clear(),I}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=Kt[t];n=E.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new xi(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Di(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Oi(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ki(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ai(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Oi),r.length>1&&r.sort(t||ki),i.length>1&&i.sort(t||ki)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function ji(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Ai,e.set(t,[i])):n>=r.length?(i=new Ai,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Mi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new R,color:new B};break;case`SpotLight`:n={position:new R,direction:new R,color:new B,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new R,color:new B,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new R,skyColor:new B,groundColor:new B};break;case`RectAreaLight`:n={color:new B,position:new R,halfWidth:new R,halfHeight:new R}}return e[t.id]=n,n}}}function Ni(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Pi=0;function Fi(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Ii(e){let t=new Mi,n=Ni(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new R);let i=new R,a=new Ve,o=new Ve;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Fi);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=V.LTC_FLOAT_1,r.rectAreaLTC2=V.LTC_FLOAT_2):(r.rectAreaLTC1=V.LTC_HALF_1,r.rectAreaLTC2=V.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Pi++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Li(e){let t=new Ii(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function Ri(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Li(e),t.set(n,[a])):r>=i.length?(a=new Li(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var zi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Bi=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Vi=[new R(1,0,0),new R(-1,0,0),new R(0,1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1)],Hi=[new R(0,-1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1),new R(0,-1,0),new R(0,-1,0)],Ui=new Ve,Wi=new R,Gi=new R;function Ki(e,t,n){let r=new xe,i=new Ct,a=new Ct,o=new yt,s=new Ye,c=new Ge,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new k({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ct},radius:{value:4}},vertexShader:zi,fragmentShader:Bi}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new mt;m.setAttribute(`position`,new ze(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new z(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(We(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){We(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){We(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Me(i.x,i.y,{format:qe,type:gt,minFilter:M,magFilter:M,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ne(i.x,i.y,b),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=$e,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Pe,d.map.depthTexture.magFilter=Pe}else l.isPointLight?(d.map=new Cn(i.x),d.map.depthTexture=new he(i.x,De)):(d.map=new Me(i.x,i.y),d.map.depthTexture=new ne(i.x,i.y,De)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=$e,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=M,d.map.depthTexture.magFilter=M):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Pe,d.map.depthTexture.magFilter=Pe);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Wi.setFromMatrixPosition(l.matrixWorld),e.position.copy(Wi),Gi.copy(e.position),Gi.add(Vi[t]),e.up.copy(Hi[t]),e.lookAt(Gi),e.updateMatrixWorld(),n.makeTranslation(-Wi.x,-Wi.y,-Wi.z),Ui.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Ui,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),x(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Me(i.x,i.y,{format:qe,type:gt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function qi(e,t){function n(){let t=!1,n=new yt,r=null,i=new yt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?me(e.DEPTH_TEST):he(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=d[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?me(e.STENCIL_TEST):he(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},f={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new B(0,0,0),E=0,D=!1,O=null,ee=null,k=null,te=null,ne=null,re=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,ie=0,ae=e.getParameter(e.VERSION);ae.indexOf(`WebGL`)===-1?ae.indexOf(`OpenGL ES`)!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(ae)[1]),A=ie>=2):(ie=parseFloat(/^WebGL (\d)/.exec(ae)[1]),A=ie>=1);let oe=null,se={},ce=e.getParameter(e.SCISSOR_BOX),le=e.getParameter(e.VIEWPORT),ue=new yt().fromArray(ce),de=new yt().fromArray(le);function fe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let pe={};pe[e.TEXTURE_2D]=fe(e.TEXTURE_2D,e.TEXTURE_2D,1),pe[e.TEXTURE_CUBE_MAP]=fe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),pe[e.TEXTURE_2D_ARRAY]=fe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),pe[e.TEXTURE_3D]=fe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),me(e.DEPTH_TEST),o.setFunc(3),Ce(!1),we(1),me(e.CULL_FACE),xe(0);function me(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function he(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ge(t,n){return p[t]!==n&&(e.bindFramebuffer(t,n),p[t]=n,t===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=n),!0)}function _e(t,n){let r=h,i=!1;if(t){r=m.get(n),r===void 0&&(r=[],m.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ve(t){return g!==t&&(e.useProgram(t),g=t,!0)}let ye={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ye[103]=e.MIN,ye[104]=e.MAX;let be={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function xe(t,n,r,i,a,o,s,c,l,u){if(t===0)_===!0&&(he(e.BLEND),_=!1);else if(_===!1&&(me(e.BLEND),_=!0),t!==5){if(t!==v||u!==D){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Et(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Et(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:Et(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:Et(`WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,v=t,D=u}}else a||=n,o||=r,s||=i,(n!==y||a!==S)&&(e.blendEquationSeparate(ye[n],ye[a]),y=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(be[r],be[i],be[o],be[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),v=t,D=!1}function Se(t,n){t.side===2?he(e.CULL_FACE):me(e.CULL_FACE);let r=t.side===1;n&&(r=!r),Ce(r),t.blending===1&&t.transparent===!1?xe(0):xe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Ee(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?me(e.SAMPLE_ALPHA_TO_COVERAGE):he(e.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function we(t){t===0?he(e.CULL_FACE):(me(e.CULL_FACE),t!==ee&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),ee=t}function Te(t){t!==k&&(A&&e.lineWidth(t),k=t)}function Ee(t,n,r){t?(me(e.POLYGON_OFFSET_FILL),(te!==n||ne!==r)&&(te=n,ne=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):he(e.POLYGON_OFFSET_FILL)}function De(t){t?me(e.SCISSOR_TEST):he(e.SCISSOR_TEST)}function Oe(t){t===void 0&&(t=e.TEXTURE0+re-1),oe!==t&&(e.activeTexture(t),oe=t)}function ke(t,n,r){r===void 0&&(r=oe===null?e.TEXTURE0+re-1:oe);let i=se[r];i===void 0&&(i={type:void 0,texture:void 0},se[r]=i),(i.type!==t||i.texture!==n)&&(oe!==r&&(e.activeTexture(r),oe=r),e.bindTexture(t,n||pe[t]),i.type=t,i.texture=n)}function Ae(){let t=se[oe];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function j(){try{e.compressedTexImage2D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function je(){try{e.compressedTexImage3D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function Me(){try{e.texSubImage2D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function M(){try{e.texSubImage3D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function Ne(){try{e.compressedTexSubImage2D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function Pe(){try{e.compressedTexSubImage3D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function Fe(){try{e.texStorage2D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function Ie(){try{e.texStorage3D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function N(){try{e.texImage2D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function P(){try{e.texImage3D(...arguments)}catch(e){Et(`WebGLState:`,e)}}function F(t){return f[t]===void 0?e.getParameter(t):f[t]}function I(t,n){f[t]!==n&&(e.pixelStorei(t,n),f[t]=n)}function Le(t){ue.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ue.copy(t))}function Re(t){de.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),de.copy(t))}function ze(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Be(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Ve(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},f={},oe=null,se={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new B(0,0,0),E=0,D=!1,O=null,ee=null,k=null,te=null,ne=null,ue.set(0,0,e.canvas.width,e.canvas.height),de.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:me,disable:he,bindFramebuffer:ge,drawBuffers:_e,useProgram:ve,setBlending:xe,setMaterial:Se,setFlipSided:Ce,setCullFace:we,setLineWidth:Te,setPolygonOffset:Ee,setScissorTest:De,activeTexture:Oe,bindTexture:ke,unbindTexture:Ae,compressedTexImage2D:j,compressedTexImage3D:je,texImage2D:N,texImage3D:P,pixelStorei:I,getParameter:F,updateUBOMapping:ze,uniformBlockBinding:Be,texStorage2D:Fe,texStorage3D:Ie,texSubImage2D:Me,texSubImage3D:M,compressedTexSubImage2D:Ne,compressedTexSubImage3D:Pe,scissor:Le,viewport:Re,reset:Ve}}function Ji(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ct,u=new WeakMap,d=new Set,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):ot(`canvas`)}function g(e,t,n){let r=1,i=Ne(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),We(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&We(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(t){e.generateMipmap(t)}function y(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function b(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];We(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||We(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?st:fe.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function x(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,We(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function S(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&u.delete(t),t.isHTMLTexture&&d.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function k(){O=0}function te(){return O}function ne(e){O=e}function re(){let e=O;return e>=i.maxTextures&&We(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),O+=1,e}function A(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ie(t,i){let a=r.get(t);if(t.isVideoTexture&&je(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)We(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)We(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ve(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ae(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ve(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function oe(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ve(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function se(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?ye(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ce={[pe]:e.REPEAT,[It]:e.CLAMP_TO_EDGE,[Rt]:e.MIRRORED_REPEAT},le={[Pe]:e.NEAREST,[me]:e.NEAREST_MIPMAP_NEAREST,[Ft]:e.NEAREST_MIPMAP_LINEAR,[M]:e.LINEAR,[St]:e.LINEAR_MIPMAP_NEAREST,[pt]:e.LINEAR_MIPMAP_LINEAR},ue={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function de(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&We(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ce[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ce[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ce[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,le[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,le[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ue[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function he(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=A(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ge(e,t,n){return Math.floor(Math.floor(e/n)/t)}function _e(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ge(n.start,r.width,4),c=ge(t.start,r.width,4);n.start<=i+1&&a===c&&ge(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ve(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=he(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=fe.getPrimaries(fe.workingColorSpace),r=o.colorSpace===``?null:fe.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=g(o.image,!1,i.maxTextureSize);t=Me(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=b(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);de(c,o);let h,y=o.mipmaps,C=o.isVideoTexture!==!0,w=f.__version===void 0||l===!0,T=u.dataReady,E=S(o,t);if(o.isDepthTexture)m=x(o.format===ee,o.type),w&&(C?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(y.length>0){C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else C?(w&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&_e(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){C&&w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,y[0].width,y[0].height,t.depth);for(let i=0,a=y.length;i<a;i++)if(h=y[i],o.format!==1023){if(r!==null){if(C){if(T){if(o.layerUpdates.size>0){let t=F(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else We(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else C?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],o.format===1023?C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?We(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):C?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(C){if(w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=F(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)C?(w&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(w){if(C)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(y.length>0){if(C&&w){let t=Ne(y[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(C){if(w){let r=Ne(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);_(o)&&v(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ye(t,o,s){if(o.image.length!==6)return;let c=he(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=fe.getPrimaries(fe.workingColorSpace),r=o.colorSpace===``?null:fe.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Me(o,m[e]);let h=m[0],y=a.convert(o.format,o.colorSpace),x=a.convert(o.type),C=b(o.internalFormat,y,x,o.normalized,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=S(o,h);de(e.TEXTURE_CUBE_MAP,o);let O;if(f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,y,x,i.data):y===null?We(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=Ne(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,y,x,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,y,x,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,y,x,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,y,x,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,y,x,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,y,x,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,y,x,i.image[t])}}}_(o)&&v(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function be(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),j(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Ae(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function xe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=x(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;j(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ae(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ae(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,c,l,o.normalized,o.colorSpace);j(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ae(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ae(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Se(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,(!l.__webglTexture||i.depthTexture.image.width!==i.width||i.depthTexture.image.height!==i.height)&&(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,C)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),de(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else ie(i.depthTexture,0);let u=l.__webglTexture,d=Ae(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)j(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)j(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ce(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Se(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?Se(i.__webglFramebuffer[0],t,0):Se(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),xe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),xe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function we(t,n,i){let a=r.get(t);n!==void 0&&be(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Ce(t)}function Te(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,w);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&j(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=b(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Ae(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),xe(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),de(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)be(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else be(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);_(i)&&v(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),de(c,a),be(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),_(a)&&v(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),de(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)be(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else be(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);_(i)&&v(r),n.unbindTexture()}t.depthBuffer&&Ce(t)}function Ee(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(_(a)){let t=y(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),v(t),n.unbindTexture()}}}let De=[],Oe=[];function ke(t){if(t.samples>0){if(j(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(De.length=0,Oe.length=0,De.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(De.push(l),Oe.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Oe)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,De))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Ae(e){return Math.min(i.maxSamples,e.samples)}function j(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function je(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function Me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(fe.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&We(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):Et(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ne(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=re,this.resetTextureUnits=k,this.getTextureUnits=te,this.setTextureUnits=ne,this.setTexture2D=ie,this.setTexture2DArray=ae,this.setTexture3D=oe,this.setTextureCube=se,this.rebindTextures=we,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=Ee,this.updateMultisampleRenderTarget=ke,this.setupDepthRenderbuffer=Ce,this.setupFrameBufferTexture=be,this.useMultisampledRTT=j,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function Yi(e,t){function n(n,r=``){let i,a=fe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Xi=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zi=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Qi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new zt(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new k({vertexShader:Xi,fragmentShader:Zi,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new z(new ie(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$i=class extends le{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Qi,_={},v=t.getContextAttributes(),y=null,b=null,x=[],S=[],C=new Ct,w=null,T=null,E=new g;E.viewport=new yt;let D=new g;D.viewport=new yt;let O=[E,D],k=new at,te=null,re=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new ft,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new ft,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new ft,x[e]=t),t.getHandSpace()};function A(e){let t=S.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,A),r.removeEventListener(`selectstart`,A),r.removeEventListener(`selectend`,A),r.removeEventListener(`squeeze`,A),r.removeEventListener(`squeezestart`,A),r.removeEventListener(`squeezeend`,A),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,ae);for(let e=0;e<x.length;e++){let t=S[e];t!==null&&(S[e]=null,x[e].disconnect(t))}te=null,re=null,h.reset();for(let e in _)delete _[e];if(e.setRenderTarget(y),f=null,d=null,u=null,r=null,b=null,he.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(C.width,C.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&We(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&We(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,A),r.addEventListener(`selectstart`,A),r.addEventListener(`selectend`,A),r.addEventListener(`squeeze`,A),r.addEventListener(`squeezestart`,A),r.addEventListener(`squeezeend`,A),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,ae),v.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(C),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;v.depth&&(o=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=v.stencil?ee:$e,a=v.stencil?Te:De);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Me(d.textureWidth,d.textureHeight,{format:de,type:_t,depthTexture:new ne(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Me(f.framebufferWidth,f.framebufferHeight,{format:de,type:_t,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),he.setContext(r),he.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function ae(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=S.indexOf(n);r>=0&&(S[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=S.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=S.length){S.push(n),r=e;break}else if(S[e]===null){S[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}let se=new R,ce=new R;function le(e,t,n){se.setFromMatrixPosition(t.matrixWorld),ce.setFromMatrixPosition(n.matrixWorld);let r=se.distanceTo(ce),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ue(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=D.near=E.near=t,k.far=D.far=E.far=n,(te!==k.near||re!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),te=k.near,re=k.far),k.layers.mask=e.layers.mask|6,E.layers.mask=k.layers.mask&-5,D.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;ue(k,i);for(let e=0;e<a.length;e++)ue(a[e],i);a.length===2?le(k,E,D):k.projectionMatrix.copy(E.projectionMatrix),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),fe(e,k,i)};function fe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=oe*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return _[e]};let pe=null;function me(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=O[n];o===void 0&&(o=new g,o.layers.enable(n),o.viewport=new yt,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=_[n];e||(e=new zt,_[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=S[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}pe&&pe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let he=new Ut;he.setAnimationLoop(me),this.setAnimationLoop=function(e){pe=e},this.dispose=function(){}}},ea=new Ve,ta=new I;ta.set(-1,0,0,0,1,0,0,0,1);function na(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Be(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(ea.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ta),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function ra(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return Et(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?We(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):We(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var ia=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),aa=null;function oa(){return aa===null&&(aa=new a(ia,16,16,qe,gt),aa.name=`DFG_LUT`,aa.minFilter=M,aa.magFilter=M,aa.wrapS=It,aa.wrapT=It,aa.generateMipmaps=!1,aa.needsUpdate=!0),aa}var sa=class{constructor(e={}){let{canvas:t=Ie(),context:n=null,depth:r=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:p=_t}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);m=n.getContextAttributes().alpha}else m=o;let h=p,g=new Set([Vt,Ue,Pt]),_=new Set([_t,De,Le,Te,ce,i]),v=new Uint32Array(4),y=new Int32Array(4),b=new R,x=null,S=null,C=[],w=[],T=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,D=!1,O=null,ee=null,k=null,te=null;this._outputColorSpace=rt;let ne=0,re=0,A=null,ie=-1,ae=null,oe=new yt,se=new yt,le=null,ue=new B(0),de=0,pe=t.width,me=t.height,he=1,ge=null,_e=null,ve=new yt(0,0,pe,me),ye=new yt(0,0,pe,me),be=!1,Se=new xe,Ce=!1,we=!1,Ee=new Ve,Oe=new R,ke=new yt,Ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},j=!1;function je(){return A===null?he:1}let M=n;function Ne(e,n){return t.getContext(e,n)}let Pe,Fe,N,P,F,I,Re,ze,Be,He,Ge,Ke,qe,Ye,Xe,Qe,$e,et,tt,nt,it,at,ot;try{let e={alpha:!0,depth:r,stencil:a,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,L,!1),t.addEventListener(`webglcontextrestored`,lt,!1),t.addEventListener(`webglcontextcreationerror`,ut,!1),M===null){let t=`webgl2`;if(M=Ne(t,e),M===null)throw Ne(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}st()}catch(e){throw t.removeEventListener(`webglcontextlost`,L,!1),t.removeEventListener(`webglcontextrestored`,lt,!1),t.removeEventListener(`webglcontextcreationerror`,ut,!1),Et(`WebGLRenderer: `+e.message),e}function st(){Pe=new Tn(M),Pe.init(),it=new Yi(M,Pe),Fe=new $t(M,Pe,e,it),N=new qi(M,Pe),Fe.reversedDepthBuffer&&f&&N.buffers.depth.setReversed(!0),ee=M.createFramebuffer(),k=M.createFramebuffer(),te=M.createFramebuffer(),P=new On(M),F=new Di,I=new Ji(M,Pe,N,F,Fe,it,P),Re=new wn(E),ze=new Wt(M),at=new Zt(M,ze),Be=new En(M,ze,P,at),He=new An(M,Be,ze,at,P),et=new kn(M,Fe,I),Xe=new en(F),Ge=new Ei(E,Re,Pe,Fe,at,Xe),Ke=new na(E,F),qe=new ji,Ye=new Ri(Pe),$e=new Xt(E,Re,N,He,m,c),Qe=new Ki(E,He,Fe),ot=new ra(M,P,Fe,N),tt=new Qt(M,Pe,P),nt=new Dn(M,Pe,P),P.programs=Ge.programs,E.capabilities=Fe,E.extensions=Pe,E.properties=F,E.renderLists=qe,E.shadowMap=Qe,E.state=N,E.info=P}h!==1009&&(T=new Mn(h,t.width,t.height,s,r,a));let ct=new $i(E,M);this.xr=ct,this.getContext=function(){return M},this.getContextAttributes=function(){return M.getContextAttributes()},this.forceContextLoss=function(){let e=Pe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Pe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return he},this.setPixelRatio=function(e){e!==void 0&&(he=e,this.setSize(pe,me,!1))},this.getSize=function(e){return e.set(pe,me)},this.setSize=function(e,n,r=!0){ct.isPresenting?We(`WebGLRenderer: Can't change size while VR device is presenting.`):(pe=e,me=n,t.width=Math.floor(e*he),t.height=Math.floor(n*he),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),T!==null&&T.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(pe*he,me*he).floor()},this.setDrawingBufferSize=function(e,n,r){pe=e,me=n,he=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(h===1009)Et(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){We(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}T.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(oe)},this.getViewport=function(e){return e.copy(ve)},this.setViewport=function(e,t,n,r){e.isVector4?ve.set(e.x,e.y,e.z,e.w):ve.set(e,t,n,r),N.viewport(oe.copy(ve).multiplyScalar(he).round())},this.getScissor=function(e){return e.copy(ye)},this.setScissor=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),N.scissor(se.copy(ye).multiplyScalar(he).round())},this.getScissorTest=function(){return be},this.setScissorTest=function(e){N.setScissorTest(be=e)},this.setOpaqueSort=function(e){ge=e},this.setTransparentSort=function(e){_e=e},this.getClearColor=function(e){return e.copy($e.getClearColor())},this.setClearColor=function(){$e.setClearColor(...arguments)},this.getClearAlpha=function(){return $e.getClearAlpha()},this.setClearAlpha=function(){$e.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(A!==null){let t=A.texture.format;e=g.has(t)}if(e){let e=A.texture.type,t=_.has(e),n=$e.getClearColor(),r=$e.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(v[0]=i,v[1]=a,v[2]=o,v[3]=r,M.clearBufferuiv(M.COLOR,0,v)):(y[0]=i,y[1]=a,y[2]=o,y[3]=r,M.clearBufferiv(M.COLOR,0,y))}else r|=M.COLOR_BUFFER_BIT}t&&(r|=M.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=M.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&M.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),O=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,L,!1),t.removeEventListener(`webglcontextrestored`,lt,!1),t.removeEventListener(`webglcontextcreationerror`,ut,!1),$e.dispose(),qe.dispose(),Ye.dispose(),F.dispose(),Re.dispose(),He.dispose(),at.dispose(),ot.dispose(),Ge.dispose(),ct.dispose(),ct.removeEventListener(`sessionstart`,xt),ct.removeEventListener(`sessionend`,St),Ct.stop()};function L(e){e.preventDefault(),ht(`WebGLRenderer: Context Lost.`),D=!0}function lt(){ht(`WebGLRenderer: Context Restored.`),D=!1;let e=P.autoReset,t=Qe.enabled,n=Qe.autoUpdate,r=Qe.needsUpdate,i=Qe.type;st(),P.autoReset=e,Qe.enabled=t,Qe.autoUpdate=n,Qe.needsUpdate=r,Qe.type=i}function ut(e){Et(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function dt(e){let t=e.target;t.removeEventListener(`dispose`,dt),ft(t)}function ft(e){mt(e),F.remove(e)}function mt(e){let t=F.get(e).programs;t!==void 0&&(t.forEach(function(e){Ge.releaseProgram(e)}),e.isShaderMaterial&&Ge.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ae);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Ft(e,t,n,r,i);N.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Be.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;at.setup(i,r,s,n,c);let h,g=tt;if(c!==null&&(h=ze.get(c),g=nt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(N.setLineWidth(r.wireframeLinewidth*je()),g.setMode(M.LINES)):g.setMode(M.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),N.setLineWidth(e*je()),i.isLineSegments?g.setMode(M.LINES):i.isLineLoop?g.setMode(M.LINE_LOOP):g.setMode(M.LINE_STRIP)}else i.isPoints?g.setMode(M.POINTS):i.isSprite&&g.setMode(M.TRIANGLES);if(i.isBatchedMesh){if(Pe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ze.get(c).bytesPerElement:1,o=F.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(M,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function z(e,t,n,r){O!==null&&e.isNodeMaterial&&O.setObject(r,e),Ce===!0&&Xe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,At(e,t,r),e.side=0,e.needsUpdate=!0,At(e,t,r),e.side=2):At(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),O!==null&&O.renderStart(e,t,n),S=Ye.get(n),S.init(t),w.push(S),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(S.pushLight(e),e.castShadow&&S.pushShadow(e))}),S.setupLights(),O!==null&&O.updateLights(S.state.lightsArray),we=this.localClippingEnabled,Ce=Xe.init(this.clippingPlanes,we),Ce===!0&&Xe.setGlobalState(this.clippingPlanes,t),O!==null&&Qe.render(S.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];z(o,n,t,e),r.add(o)}else z(i,n,t,e),r.add(i)}}),S=w.pop(),O!==null&&O.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=F.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Pe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let vt=null;function bt(e){vt&&vt(e)}function xt(){Ct.stop()}function St(){Ct.start()}let Ct=new Ut;Ct.setAnimationLoop(bt),typeof self<`u`&&Ct.setContext(self),this.setAnimationLoop=function(e){vt=e,ct.setAnimationLoop(e),e===null?Ct.stop():Ct.start()},ct.addEventListener(`sessionstart`,xt),ct.addEventListener(`sessionend`,St),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){Et(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(D===!0)return;O!==null&&O.renderStart(e,t);let n=ct.enabled===!0&&ct.isPresenting===!0,r=T!==null&&(A===null||n)&&T.begin(E,A);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(t),t=ct.getCamera()),e.isScene===!0&&e.onBeforeRender(E,e,t,A),S=Ye.get(e,w.length),S.init(t),S.state.textureUnits=I.getTextureUnits(),w.push(S),Ee.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),Se.setFromProjectionMatrix(Ee,Ze,t.reversedDepth),we=this.localClippingEnabled,Ce=Xe.init(this.clippingPlanes,we),x=qe.get(e,C.length),x.init(),C.push(x),ct.enabled===!0&&ct.isPresenting===!0){let e=E.xr.getDepthSensingMesh();e!==null&&wt(e,t,-1/0,E.sortObjects)}wt(e,t,0,E.sortObjects),x.finish(),O!==null&&O.updateLights(S.state.lightsArray),E.sortObjects===!0&&x.sort(ge,_e),j=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,j&&$e.addToRenderList(x,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Ce===!0&&Xe.beginShadows();let i=S.state.shadowsArray;if(Qe.render(i,e,t),Ce===!0&&Xe.endShadows(),(r&&T.hasRenderPass())===!1){let n=x.opaque,r=x.transmissive;if(S.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];Dt(n,r,e,a)}j&&$e.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Tt(x,e,n,n.viewport)}}else r.length>0&&Dt(n,r,e,t),j&&$e.render(e),Tt(x,e,t)}A!==null&&re===0&&(I.updateMultisampleRenderTarget(A),I.updateRenderTargetMipmap(A)),r&&T.end(E),e.isScene===!0&&e.onAfterRender(E,e,t),at.resetDefaultState(),ie=-1,ae=null,w.pop(),w.length>0?(S=w[w.length-1],I.setTextureUnits(S.state.textureUnits),Ce===!0&&Xe.setGlobalState(E.clippingPlanes,S.state.camera)):S=null,C.pop(),x=C.length>0?C[C.length-1]:null,O!==null&&O.renderEnd()};function wt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)S.pushLightProbeGrid(e);else if(e.isLight)S.pushLight(e),e.castShadow&&S.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(Se)){r&&ke.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ee);let i=He.update(e),a=e.material;a.visible&&x.push(e,i,a,n,ke.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(Se))){let i=He.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ke.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ke.copy(e.boundingSphere.center)),ke.applyMatrix4(e.matrixWorld).applyMatrix4(Ee)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&x.push(e,i,c,n,ke.z,s,t)}}else a.visible&&x.push(e,i,a,n,ke.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)wt(i[e],t,n,r)}function Tt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;S.setupLightsView(n),Ce===!0&&Xe.setGlobalState(E.clippingPlanes,n),r&&N.viewport(oe.copy(r)),i.length>0&&Ot(i,t,n),a.length>0&&Ot(a,t,n),o.length>0&&Ot(o,t,n),N.buffers.depth.setTest(!0),N.buffers.depth.setMask(!0),N.buffers.color.setMask(!0),N.setPolygonOffset(!1)}function Dt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[r.id]===void 0){let e=Pe.has(`EXT_color_buffer_half_float`)||Pe.has(`EXT_color_buffer_float`);S.state.transmissionRenderTarget[r.id]=new Me(1,1,{generateMipmaps:!0,type:e?gt:_t,minFilter:pt,samples:Math.max(4,Fe.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:fe.workingColorSpace})}let i=S.state.transmissionRenderTarget[r.id],o=r.viewport||oe;i.setSize(o.z*E.transmissionResolutionScale,o.w*E.transmissionResolutionScale);let s=E.getRenderTarget(),c=E.getActiveCubeFace(),l=E.getActiveMipmapLevel();E.setRenderTarget(i),E.getClearColor(ue),de=E.getClearAlpha(),de<1&&E.setClearColor(16777215,.5),E.clear(),j&&$e.render(n);let u=E.toneMapping;E.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),S.setupLightsView(r),Ce===!0&&Xe.setGlobalState(E.clippingPlanes,r),Ot(e,n,r),I.updateMultisampleRenderTarget(i),I.updateRenderTargetMipmap(i),Pe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,kt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(I.updateMultisampleRenderTarget(i),I.updateRenderTargetMipmap(i))}E.setRenderTarget(s,c,l),E.setClearColor(ue,de),d!==void 0&&(r.viewport=d),E.toneMapping=u}function Ot(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&kt(o,t,n,s,l,c)}}function kt(e,t,n,r,i,a){O!==null&&i.isNodeMaterial&&O.setObject(e,i),e.onBeforeRender(E,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(E,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,E.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,E.renderBufferDirect(n,t,r,i,e,a),i.side=2):E.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(E,t,n,r,i,a)}function At(e,t,n){t.isScene!==!0&&(t=Ae);let r=F.get(e),i=S.state.lights,a=S.state.shadowsArray,o=i.state.version,s=Ge.getParameters(e,i.state,a,t,n,S.state.lightProbeGridArray),c=Ge.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Re.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,dt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Mt(e,s),d}else s.uniforms=Ge.getUniforms(e),O!==null&&e.isNodeMaterial&&O.build(e,n,s),e.onBeforeCompile(s,E),d=Ge.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Xe.uniform),Mt(e,s),r.needsLights=Lt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=S.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function jt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=zr.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Mt(e,t){let n=F.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Nt(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];b.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(b))return n}return null}function Ft(e,t,n,r,i){t.isScene!==!0&&(t=Ae),I.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=A===null?E.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:fe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Re.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(h=E.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=F.get(r),y=S.state.lights;if(Ce===!0&&(we===!0||e!==ae)){let t=e===ae&&r.id===ie;Xe.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Xe.numPlanes||v.numIntersection!==Xe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=S.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=At(r,t,i),O&&r.isNodeMaterial&&O.onUpdateProgram(r,x,v));let C=!1,w=!1,T=!1,D=x.getUniforms(),ee=v.uniforms;if(N.useProgram(x.program)&&(C=!0,w=!0,T=!0),r.id!==ie&&(ie=r.id,w=!0),v.needsLights){let e=Nt(S.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,w=!0)}if(C||ae!==e){N.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),D.setValue(M,`projectionMatrix`,e.projectionMatrix),D.setValue(M,`viewMatrix`,e.matrixWorldInverse);let t=D.map.cameraPosition;t!==void 0&&t.setValue(M,Oe.setFromMatrixPosition(e.matrixWorld)),Fe.logarithmicDepthBuffer&&D.setValue(M,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&D.setValue(M,`isOrthographic`,e.isOrthographicCamera===!0),ae!==e&&(ae=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&D.setValue(M,`sunShadowMap`,y.state.sunShadowMap,I),y.state.directionalShadowMap.length>0&&D.setValue(M,`directionalShadowMap`,y.state.directionalShadowMap,I),y.state.spotShadowMap.length>0&&D.setValue(M,`spotShadowMap`,y.state.spotShadowMap,I),y.state.pointShadowMap.length>0&&D.setValue(M,`pointShadowMap`,y.state.pointShadowMap,I)),i.isSkinnedMesh){D.setOptional(M,i,`bindMatrix`),D.setOptional(M,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),D.setValue(M,`boneTexture`,e.boneTexture,I))}i.isBatchedMesh&&(D.setOptional(M,i,`batchingTexture`),D.setValue(M,`batchingTexture`,i._matricesTexture,I),D.setOptional(M,i,`batchingIdTexture`),D.setValue(M,`batchingIdTexture`,i._indirectTexture,I),D.setOptional(M,i,`batchingColorTexture`),i._colorsTexture!==null&&D.setValue(M,`batchingColorTexture`,i._colorsTexture,I));let k=n.morphAttributes;if((k.position!==void 0||k.normal!==void 0||k.color!==void 0)&&et.update(i,n,x),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,D.setValue(M,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(ee.envMapIntensity.value=t.environmentIntensity),ee.dfgLUT!==void 0&&(ee.dfgLUT.value=oa()),w){if(D.setValue(M,`toneMappingExposure`,E.toneMappingExposure),v.needsLights&&It(ee,T),a&&r.fog===!0&&Ke.refreshFogUniforms(ee,a),Ke.refreshMaterialUniforms(ee,r,he,me,S.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;ee.probesSH.value=e.texture,ee.probesMin.value.copy(e.boundingBox.min),ee.probesMax.value.copy(e.boundingBox.max),ee.probesResolution.value.copy(e.resolution)}zr.upload(M,jt(v),ee,I)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(zr.upload(M,jt(v),ee,I),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&D.setValue(M,`center`,i.center),D.setValue(M,`modelViewMatrix`,i.modelViewMatrix),D.setValue(M,`normalMatrix`,i.normalMatrix),D.setValue(M,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ot.update(n,x),ot.bind(n,x)}}return x}function It(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Lt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ne},this.getActiveMipmapLevel=function(){return re},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(e,t,n){let r=F.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),F.get(e.texture).__webglTexture=t,F.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=F.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){A=e,ne=t,re=n;let r=null,i=!1,a=!1;if(e){let o=F.get(e);if(o.__useDefaultFramebuffer!==void 0){N.bindFramebuffer(M.FRAMEBUFFER,o.__webglFramebuffer),oe.copy(e.viewport),se.copy(e.scissor),le=e.scissorTest,N.viewport(oe),N.scissor(se),N.setScissorTest(le),ie=-1;return}if(o.__webglFramebuffer===void 0)I.setupRenderTarget(e);else if(o.__hasExternalTextures)I.rebindTextures(e,F.get(e.texture).__webglTexture,F.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&F.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);I.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=F.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&I.useMultisampledRTT(e)===!1?F.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,oe.copy(e.viewport),se.copy(e.scissor),le=e.scissorTest}else oe.copy(ve).multiplyScalar(he).floor(),se.copy(ye).multiplyScalar(he).floor(),le=be;if(n!==0&&(r=ee),N.bindFramebuffer(M.FRAMEBUFFER,r)&&N.drawBuffers(e,r),N.viewport(oe),N.scissor(se),N.setScissorTest(le),i){let r=F.get(e.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=F.get(e.textures[t]);M.framebufferTextureLayer(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=F.get(e.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,t.__webglTexture,n)}ie=-1};function Rt(e){let t=F.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Fe.textureFormatReadable(e.format),t.__typeReadable=Fe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){Et(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){N.bindFramebuffer(M.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+s);let u=Rt(o);if(u.__formatReadable===!1){Et(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){Et(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&M.readPixels(t,n,r,i,it.convert(c),it.convert(l),a)}finally{let e=A===null?null:F.get(A).__webglFramebuffer;N.bindFramebuffer(M.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){N.bindFramebuffer(M.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+s);let d=Rt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=M.createBuffer();M.bindBuffer(M.PIXEL_PACK_BUFFER,f),M.bufferData(M.PIXEL_PACK_BUFFER,a.byteLength,M.STREAM_READ),M.readPixels(t,n,r,i,it.convert(l),it.convert(u),0),M.bindBuffer(M.PIXEL_PACK_BUFFER,null);let p=A===null?null:F.get(A).__webglFramebuffer;N.bindFramebuffer(M.FRAMEBUFFER,p);let m=M.fenceSync(M.SYNC_GPU_COMMANDS_COMPLETE,0);return M.flush(),await Je(M,m,4),M.bindBuffer(M.PIXEL_PACK_BUFFER,f),M.getBufferSubData(M.PIXEL_PACK_BUFFER,0,a),M.bindBuffer(M.PIXEL_PACK_BUFFER,null),M.deleteBuffer(f),M.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;I.setTexture2D(e,0),M.copyTexSubImage2D(M.TEXTURE_2D,n,0,0,o,s,i,a),N.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=it.convert(t.format),_=it.convert(t.type),v;t.isData3DTexture?(I.setTexture3D(t,0),v=M.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(I.setTexture2DArray(t,0),v=M.TEXTURE_2D_ARRAY):(I.setTexture2D(t,0),v=M.TEXTURE_2D),N.activeTexture(M.TEXTURE0),N.pixelStorei(M.UNPACK_FLIP_Y_WEBGL,t.flipY),N.pixelStorei(M.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),N.pixelStorei(M.UNPACK_ALIGNMENT,t.unpackAlignment);let y=N.getParameter(M.UNPACK_ROW_LENGTH),b=N.getParameter(M.UNPACK_IMAGE_HEIGHT),x=N.getParameter(M.UNPACK_SKIP_PIXELS),S=N.getParameter(M.UNPACK_SKIP_ROWS),C=N.getParameter(M.UNPACK_SKIP_IMAGES);N.pixelStorei(M.UNPACK_ROW_LENGTH,h.width),N.pixelStorei(M.UNPACK_IMAGE_HEIGHT,h.height),N.pixelStorei(M.UNPACK_SKIP_PIXELS,l),N.pixelStorei(M.UNPACK_SKIP_ROWS,u),N.pixelStorei(M.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=F.get(e),r=F.get(t),h=F.get(n.__renderTarget),g=F.get(r.__renderTarget);N.bindFramebuffer(M.READ_FRAMEBUFFER,h.__webglFramebuffer),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,F.get(e).__webglTexture,i,d+n),M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,F.get(t).__webglTexture,a,m+n)),M.blitFramebuffer(l,u,o,s,f,p,o,s,M.DEPTH_BUFFER_BIT,M.NEAREST);N.bindFramebuffer(M.READ_FRAMEBUFFER,null),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||F.has(e)){let n=F.get(e),r=F.get(t);N.bindFramebuffer(M.READ_FRAMEBUFFER,k),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,te);for(let e=0;e<c;e++)w?M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):M.framebufferTexture2D(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,n.__webglTexture,i),T?M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):M.framebufferTexture2D(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,r.__webglTexture,a),i===0?T?M.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):M.copyTexSubImage2D(v,a,f,p,l,u,o,s):M.blitFramebuffer(l,u,o,s,f,p,o,s,M.COLOR_BUFFER_BIT,M.NEAREST);N.bindFramebuffer(M.READ_FRAMEBUFFER,null),N.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?M.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?M.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):M.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?M.texSubImage2D(M.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?M.compressedTexSubImage2D(M.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):M.texSubImage2D(M.TEXTURE_2D,a,f,p,o,s,g,_,h);N.pixelStorei(M.UNPACK_ROW_LENGTH,y),N.pixelStorei(M.UNPACK_IMAGE_HEIGHT,b),N.pixelStorei(M.UNPACK_SKIP_PIXELS,x),N.pixelStorei(M.UNPACK_SKIP_ROWS,S),N.pixelStorei(M.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&M.generateMipmap(v),N.unbindTexture()},this.initRenderTarget=function(e){F.get(e).__webglFramebuffer===void 0&&I.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?I.setTextureCube(e,0):e.isData3DTexture?I.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?I.setTexture2DArray(e,0):I.setTexture2D(e,0),N.unbindTexture()},this.resetState=function(){ne=0,re=0,A=null,N.reset(),at.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Ze}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=fe._getDrawingBufferColorSpace(e),t.unpackColorSpace=fe._getUnpackColorSpace()}},ca={tdm:{name:`Team Deathmatch`,short:`TDM`,secs:600,goal:40,goalText:`First to 40`},ffa:{name:`Free-for-All`,short:`FFA`,secs:480,goal:20,goalText:`First to 20 kills`},domination:{name:`Domination`,short:`DOM`,secs:480,goal:150,goalText:`Hold points · first to 150`},payload:{name:`Payload`,short:`PAY`,secs:300,goal:100,goalText:`Alpha pushes the cart · Bravo stops it`}};function la(e,t=!1){let n=ca[e]??ca.tdm;if(!t)return n;let r=e===`payload`?n.goal:n.goal/2;return{...n,secs:n.secs/2,goal:r,goalText:n.goalText.replace(String(n.goal),String(r))}}var ua={space_station:{base:-33,spots:[[1.5,-16],[-1.5,-22],[-4,-4],[4,4],[0,-7],[0,7],[1.5,16],[-1.5,22],[17,3],[21,-3],[-17,-3],[-21,3]]},moon_city:{base:-40,spots:[[-14,-30],[-14,-18],[-14,16],[-14,28],[14,30],[14,18],[14,-16],[14,-28],[-10,28],[10,28],[-10,-28],[10,-28]]}},da={space_station:[[-18,0,`A`],[0,0,`B`],[18,0,`C`]],moon_city:[[-16,0,`A`],[0,0,`B`],[16,0,`C`]]},fa={space_station:[[0,-31],[0,31]],moon_city:[[0,-40],[-11,-37],[-15,-30],[-15,-6],[0,0],[15,6],[15,30],[11,37],[0,40]]},pa=4.5,ma=4,ha=1.2,ga=8,_a=.4,va=[33,66];function ya(e,t,n,r){let i=[0,0];for(let a of e)Math.hypot(a.x-t,a.z-n)<=r&&i[a.team===0?0:1]++;return i}function ba(e,t,n,r){for(let i of e){let[e,a]=ya(t,i.x,i.z,pa);if(e>0==a>0)continue;let o=e>0?1:-1,s=Math.min(3,e+a),c=1/ma*(1+.5*(s-1)),l=i.progress;i.progress=Math.max(-1,Math.min(1,i.progress+o*c*n)),i.owner!==-1&&Math.sign(i.progress)!==(i.owner===0?1:-1)&&i.progress!==l&&(i.owner=-1,r?.(i)),Math.abs(i.progress)>=1&&i.owner===-1&&(i.owner=i.progress>0?0:1,r?.(i))}}var xa=class{constructor(e){this.points=fa[e]??fa.space_station,this.lens=[];for(let e=1;e<this.points.length;e++)this.lens.push(Math.hypot(this.points[e][0]-this.points[e-1][0],this.points[e][1]-this.points[e-1][1]));this.length=this.lens.reduce((e,t)=>e+t,0)}at(e){let t=Math.max(0,Math.min(100,e))/100*this.length;for(let e=0;e<this.lens.length;e++){if(t<=this.lens[e]||e===this.lens.length-1){let n=this.lens[e]?Math.min(1,t/this.lens[e]):0,[r,i]=this.points[e],[a,o]=this.points[e+1];return[r+(a-r)*n,i+(o-i)*n,Math.atan2(a-r,o-i)]}t-=this.lens[e]}return this.points[this.points.length-1]}};function Sa(e,t,n,r,i){let[a,o]=t.at(e.pct),[s,c]=ya(n,a,o,5),l=e.checkpoint>0?va[e.checkpoint-1]:0;for(e.cartState=`idle`,s>0&&c===0?(e.cartState=`push`,e.idle=0,e.pct=Math.min(100,e.pct+ha*(1+.25*(Math.min(s,3)-1))*r)):s>0&&c>0?(e.cartState=`contested`,e.idle=0):(e.idle+=r,e.idle>ga&&(e.cartState=`rollback`,e.pct=Math.max(l,e.pct-_a*r)));e.checkpoint<va.length&&e.pct>=va[e.checkpoint];)e.checkpoint++,i?.()}var Ca={hullLight:12568794,hullMid:10135231,hullDark:3884134,hullNavy:2304586,metal:7108240,rubber:1843251,glowBlue:3065343,glowOrange:16747039,neonPink:16727212,neonPurple:10181887,neonMint:4063173,neonYellow:16765503,teamBlue:3111935,teamRed:16726843,street:2764618,sidewalk:4936565,glass:8378623},wa=new Map;function Ta(e,{rough:t=.62,metal:n=.12,map:r=null,flat:i=!0}={}){let a=`s:${e}:${t}:${n}:${r?.uuid??``}:${i}`;if(wa.has(a))return wa.get(a);let o=new At({color:e,roughness:t,metalness:n,flatShading:i,map:r});return wa.set(a,o),o}function Ea(e,t=1.8){let n=`g:${e}:${t}`;if(wa.has(n))return wa.get(n);let r=new At({color:0,emissive:e,emissiveIntensity:t,roughness:1,metalness:0});return wa.set(n,r),r}function Da(e=Ca.glass,t=.18){let n=`gl:${e}:${t}`;if(wa.has(n))return wa.get(n);let r=new At({color:e,transparent:!0,opacity:t,roughness:.05,metalness:.3,depthWrite:!1,side:2});return wa.set(n,r),r}function Oa(e){e.updateMatrixWorld(!0);let t=new Map,n=[],r=new Map;e.traverse(r=>{if(r.userData.dynamic&&r!==e){n.push(r);return}if(!r.isMesh||n.some(e=>Aa(r,e)))return;let i=r.geometry.index?r.geometry.toNonIndexed():r.geometry.clone();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&i.deleteAttribute(e);i.attributes.uv||i.setAttribute(`uv`,new ze(new Float32Array(i.attributes.position.count*2),2)),i.applyMatrix4(r.matrixWorld);let a=t.get(r.material)??[];a.push({geo:i,breakable:ka(r,e)}),t.set(r.material,a)});let i=new T;i.name=`static-batch`;for(let[e,n]of t){let t=dt(n.map(e=>e.geo),!1),a=n.map(e=>e.geo.attributes.position.count);if(n.forEach(e=>e.geo.dispose()),!t)continue;let o=new z(t,e),s=0;n.forEach(({breakable:e},t)=>{e&&(r.has(e.collider)||r.set(e.collider,{...e,parts:[]}),r.get(e.collider).parts.push({mesh:o,start:s,count:a[t]})),s+=a[t]});let c=e.emissiveIntensity>0&&e.color?.getHex()===0;o.castShadow=!e.transparent&&!c,o.receiveShadow=!e.transparent&&!c,o.matrixAutoUpdate=!1,e.transparent&&(o.renderOrder=1),i.add(o)}for(let e of n)e.getWorldPosition(e.position),e.getWorldQuaternion(e.quaternion),i.add(e);return i.userData.breakables=[...r.values()],i}function ka(e,t){for(let n=e;n&&n!==t;n=n.parent)if(n.userData.breakable)return n.userData.breakable;return null}function Aa(e,t){for(let n=e.parent;n;n=n.parent)if(n===t)return!0;return!1}var ja=navigator.maxTouchPoints>0&&matchMedia(`(pointer: coarse)`).matches&&!matchMedia(`(any-pointer: fine)`).matches,Ma=ja?`touch`:`mouse`,Na=`xbox`,Pa=-1/0,Fa=new Set,Ia={mouse:{fire:`Left click`,aim:`Right click`,jump:`Space`,crouch:`C`,reload:`R`,sprint:`Shift`,ability:`E`,ultimate:`Q`,trait:`X`,weapon:`1 2 3`,knife:`3`,killstreak:`4`,scoreboard:`Tab`,pause:`Esc`,voice:`V`,ping:`G`,skins:`K`,shop:`M`,settings:`P`},xbox:{fire:`RT`,aim:`LT`,jump:`A`,crouch:`B`,reload:`X`,sprint:`L3`,ability:`LB`,ultimate:`RB`,trait:`←`,weapon:`Y`,knife:`R3`,killstreak:`↑`,scoreboard:`View`,pause:`Menu`,voice:`↓`,ping:`→`},ps:{fire:`R2`,aim:`L2`,jump:`✕`,crouch:`○`,reload:`□`,sprint:`L3`,ability:`L1`,ultimate:`R1`,trait:`←`,weapon:`△`,knife:`R3`,killstreak:`↑`,scoreboard:`Create`,pause:`Options`,voice:`↓`,ping:`→`}};function La(e){e!==Ma&&(Ma=e,Ra())}function Ra(){document.body.dataset.input=Ma;for(let e of Fa)e(Ma)}var za={isPhone:ja,get mode(){return Ma},get touch(){return Ma===`touch`},get pad(){return Ma===`pad`},setMode:La,setPadStyle(e){e!==Na&&(Na=e,Ma===`pad`&&Ra())},label(e){return(Ma===`touch`?``:Ia[Ma===`pad`?Na:`mouse`][e])??``},onChange(e){Fa.add(e),e(Ma)}};document.body.dataset.input=Ma,addEventListener(`touchstart`,()=>{Pa=performance.now(),La(`touch`)},{capture:!0,passive:!0});var Ba=e=>performance.now()-Pa>1200&&!e.sourceCapabilities?.firesTouchEvents;addEventListener(`mousemove`,e=>{Ma!==`mouse`&&Math.abs(e.movementX)+Math.abs(e.movementY)>3&&Ba(e)&&La(`mouse`)},!0),addEventListener(`mousedown`,e=>{Ba(e)&&La(`mouse`)},!0),addEventListener(`keydown`,e=>{e.isTrusted&&Ma!==`mouse`&&e.key!==`Unidentified`&&e.target?.tagName!==`INPUT`&&La(`mouse`)},!0);var Va={light:za.touch,quality:2,mirror:!za.touch,glow:1},Ha=e=>()=>(e=e*16807%2147483647)/2147483647,Ua=(e,t=1)=>{let n=e=>Math.max(0,Math.min(255,Math.round(e*t)));return`rgb(${n(e>>16)},${n(e>>8&255)},${n(e&255)})`},Wa=e=>Ua(65793*Math.round(Math.max(0,Math.min(1,e))*255)),Ga=e=>{let t=document.createElement(`canvas`);return t.width=t.height=e,t},Ka=new Map;function qa(e,t,n){let r=`${e}:${t}:${n}`;if(Ka.has(r))return Ka.get(r);let i=new Float32Array(e*e),a=.5,o=t;for(let t=0;t<4&&o<=e/2;t++,a*=.5,o*=2){let r=Ha(n*97+t*13+1),s=Float32Array.from({length:o*o},r);for(let t=0;t<e;t++){let n=t/e*o,r=n|0,c=n-r,l=c*c*(3-2*c),u=r*o,d=(r+1)%o*o;for(let n=0;n<e;n++){let r=n/e*o,c=r|0,f=r-c,p=f*f*(3-2*f),m=(c+1)%o,h=s[u+c]+(s[u+m]-s[u+c])*p,g=s[d+c]+(s[d+m]-s[d+c])*p;i[t*e+n]+=(h+(g-h)*l)*a}}}return Ka.set(r,i),i}var Ja=class{constructor(e){this.size=e,this.lit=!1,[this.c,this.h,this.r,this.e]=[0,1,2,3].map(()=>Ga(e).getContext(`2d`,{willReadFrequently:!0})),this.e.fillStyle=`#000`,this.e.fillRect(0,0,e,e)}rect(e,t,n,r,i,a=.5,o=.7,s=null){let c=this.size;for(let[l,u]of[[this.c,typeof i==`number`?Ua(i):i],[this.h,Wa(a)],[this.r,Wa(o)],[this.e,s===null?`#000`:typeof s==`number`?Ua(s):s]])l.fillStyle=u,l.fillRect(e*c,t*c,n*c,r*c);this.lit||=s!==null}shade(e,t,n,r,i=.5,a=.012){let o=this.size,s=this.c;for(let c=0;c<4;c++){let l=a*(1-c/4);s.strokeStyle=`rgba(4,3,10,${i/4})`,s.lineWidth=l*2*o,s.strokeRect(e*o,t*o,n*o,r*o)}}};function Ya(e,t,n){let r=new Ke(e);return t&&(r.colorSpace=rt),r.anisotropy=Va.light?4:8,n&&(r.wrapS=r.wrapT=pe),r}function Xa(e,t,n){let r=e.getImageData(0,0,t,t).data,i=e.createImageData(t,t),a=i.data,o=(e,n)=>r[((n+t)%t*t+(e+t)%t)*4],s=t/512*n/32;for(let e=0,n=0;e<t;e++)for(let r=0;r<t;r++,n+=4){let t=(o(r-1,e)-o(r+1,e))*s,i=(o(r,e+1)-o(r,e-1))*s,c=1/Math.hypot(t,i,1);a[n]=(t*c*.5+.5)*255,a[n+1]=(i*c*.5+.5)*255,a[n+2]=(c*.5+.5)*255,a[n+3]=255}let c=Ga(t);return c.getContext(`2d`).putImageData(i,0,0),c}function Za(e,{dirt:t=.4,grain:n=.12,drips:r=0,bump:i=10,seed:a=1,stretch:o=1,tint:s=[.62,.6,.72]}){let{size:c}=e,l=qa(c,4,a),u=qa(c,64,a+5),d=e.c.getImageData(0,0,c,c),f=e.h.getImageData(0,0,c,c),p=e.r.getImageData(0,0,c,c),m=Float32Array.from(qa(c,32,a+9).subarray(0,c));for(let e=0,a=0,h=0;e<c;e++)for(let g=0;g<c;g++,a+=4,h++){let _=u[(e/o|0)*c+g]-.47,v=Math.max(0,l[h]-.38)*2.4*t,y=r*Math.max(0,m[g]-.5)*3*(.4+l[h]),b=Math.max(.12,1-v-y)*(1+_*n*4);d.data[a]*=b*(1-v*(1-s[0])*.6),d.data[a+1]*=b*(1-v*(1-s[1])*.6),d.data[a+2]*=b*(1-v*(1-s[2])*.6),f.data[a]+=_*i*2,p.data[a+1]=Math.max(8,Math.min(250,p.data[a]+_*60+v*50-y*60)),p.data[a]=255,p.data[a+2]=0}e.c.putImageData(d,0,0),e.h.putImageData(f,0,0),e.r.putImageData(p,0,0)}var Qa=new Map;function $a(e,t,n,{bumps:r=1,tile:i=!0,...a}={}){if(Qa.has(e))return Qa.get(e);let o=new Ja(Va.light?t/2:t);n(o,Ha(e.length*7919+e.charCodeAt(0)*31)),Za(o,a);let s={map:Ya(o.c.canvas,!0,i),normalMap:Ya(Xa(o.h,o.size,r),!1,i),roughnessMap:Ya(o.r.canvas,!1,i)};return o.lit&&(s.emissiveMap=Ya(o.e.canvas,!0,i)),Qa.set(e,s),s}var eo=new Map;function to(e,t,n={}){let r=e+JSON.stringify(n);if(!eo.has(r)){let e=t();eo.set(r,new At({...e,roughness:1,metalness:0,...e.emissiveMap?{emissive:16777215,emissiveIntensity:1}:{},...n}))}return eo.get(r)}function no(){for(let e of eo.values())e.userData.base&&e.color.copy(e.userData.base)}var ro=[7031358,6045750,7819846,5388854];function io(e,t,n,r,i,a,o,{upright:s=!0,colors:c=ro,base:l=.5}={}){e.rect(n,r,i,a,460042,.1,.9);for(let u=0;u<o;u++){let d=(s?i:a)/o,f=d*.05,p=.8+t()*.45,m=c[t()*c.length|0],h=(s?n:r)+u*d+f/2,g=d-f,_=(t,n,r,i,a,o,c)=>s?e.rect(t,n,r,i,a,o,c):e.rect(n,t,i,r,a,o,c),v=s?r:n,y=s?a:i;_(h,v,g,y,Ua(m,p),l+t()*.12,.55+t()*.25);for(let e=0;e<5;e++)_(h+t()*g*.94,v,g*.05,y,Ua(m,p*(.55+t()*.75)),l+.02+t()*.08,.7);_(h,v,g*.05,y,Ua(m,p*1.7),l+.1,.45)}}function ao(e,t,n,r,i,a,{cols:o=3,rows:s=4,warm:c=16758629,on:l=!0,frame:u=1905682}={}){let d=e.size,f=l?.55+t()*.4:0;if(e.rect(n,r,i,a,l?13481100:5065304,.35,.85,l?Ua(c,f):null),l){let o=e.e.createRadialGradient((n+i*(.3+t()*.4))*d,(r+a*.62)*d,0,(n+i/2)*d,(r+a/2)*d,Math.max(i,a)*d*.8);o.addColorStop(0,`rgba(255,240,205,0.6)`),o.addColorStop(.5,`rgba(255,180,100,0.05)`),o.addColorStop(1,`rgba(40,8,0,0.6)`),e.e.fillStyle=o,e.e.fillRect(n*d,r*d,i*d,a*d),t()<.35&&(e.e.fillStyle=`rgba(30,8,2,0.55)`,e.e.beginPath(),e.e.ellipse((n+i*(.3+t()*.4))*d,(r+a*.95)*d,i*.17*d,a*.42*d,0,0,7),e.e.fill())}let p=Math.min(i,a)*.035;for(let t=1;t<o;t++)e.rect(n+i*t/o-p/2,r,p,a,u,.55,.6);for(let t=1;t<s;t++)e.rect(n,r+a*t/s-p/2,i,p,u,.55,.6);for(let[t,o,s,c]of[[n,r,i,p*1.8],[n,r+a-p*1.8,i,p*1.8],[n,r,p*1.8,a],[n+i-p*1.8,r,p*1.8,a]])e.rect(t,o,s,c,u,.65,.55)}function oo(e,t,n,r,i,a,o,s){e.rect(n,r,i,a,722960,.15,.7,s);let c=i/o;for(let i=0;i<o;i++)e.rect(n+i*c+c*.28,r,c*.44,a,Ua(ro[i%4],.9+t()*.4),.6,.6);for(let t of[.02,.5,.95])e.rect(n,r+a*t,i,a*.035,2759962,.66,.6)}var so=(e=0)=>to(`facade${e}`,()=>$a(`facade${e}`,1024,(t,n)=>{for(let t=0;t<e*7;t++)n();let r=[9078436,10256520,7503530][e%3],i=1/3,a=1/4;t.rect(0,0,1,1,r,.45,.85);for(let e=0;e<3;e++)for(let r=0;r<4;r++){let o=r*a,s=e*i,c=o+.022,l=.20600000000000002,u=n(),d=n()<(e===2?.75:.6),f=[16758629,16753229,16763274,16744368,8378623][n()*5|0];if(e===2)io(t,n,c,s+i*.66,l,i*.3,7),u<.5?ao(t,n,c,s+i*.16,l,i*.47,{cols:4,rows:3,warm:f,on:d}):oo(t,n,c,s+i*.16,l,i*.47,11,d?Ua(f,.5):null);else if(u<.55){ao(t,n,c+.01,s+i*.24,.18600000000000003,i*.46,{cols:4,rows:3,warm:f,on:d}),io(t,n,c,s+i*.72,l,i*.12,1,{upright:!1});for(let e=0;e<9;e++)t.rect(c+l*(e+.3)/9,s+i*.72,.004,i*.18,2102810,.7,.6)}else u<.8?oo(t,n,c+.012,s+i*.22,.18200000000000002,i*.52,9,d?Ua(f,.42):null):io(t,n,c,s+i*.12,l,i*.8,6);t.shade(c,s+i*.1,l,i*.86,.9,.01)}for(let e=0;e<4;e++)t.rect(e*a-.011,0,.022,1,3022877,.85,.55),t.rect(e*a-.011,0,.003,1,5914680,.88,.45);t.rect(.989,0,.011,1,3022877,.85,.55);for(let e=0;e<3;e++)t.rect(0,e*i,1,.026,2497049,.95,.55),t.rect(0,e*i+.022,1,.004,657163,.3,.8)},{bumps:2.4,dirt:.36,drips:.25,seed:3+e}),{emissiveIntensity:.3}),co=e=>to(`mega${e}`,()=>$a(`mega${e}`,512,(t,n)=>{t.rect(0,0,1,1,[9278381,10719903,8362670][e%3],.5,.45);let r=[[16761466,16748362,16769973],[16736952,16756850,12160255],[7657983,12577535,16761466]][e%3];for(let e=0;e<20;e++){let i=.2+n()*.5,a=n()<.12;for(let o=0;o<20;o++){let s=a||n()<i;t.rect((o+.16)/20,(e+.24)/20,.68/20,.5/20,2900056,.3,.12,s?Ua(r[n()*3|0],.25+n()*.75):null)}t.rect(0,e/20,1,.1/20,855578,.7,.6)}},{bumps:1.2,dirt:.3,drips:.3,seed:20+e}),{emissiveIntensity:.3}),lo=(e=16777215)=>to(`kawara`,()=>$a(`kawara`,512,(e,t)=>{let n=e.size;e.rect(0,0,1,1,1053471,.1,.6);for(let r=0;r<6;r++)for(let i=0;i<6;i++){let a=.75+t()*.5,o=i/6,s=r/6;for(let t=0;t<16;t++){let n=(t+.5)/16,r=Math.sin(n*Math.PI)**.7;e.rect(o+(n-.5/16)/6,s,1.05/16/6,1/6,Ua(3818848,a*(.4+r*.8)),.15+r*.7,.42)}let c=e.c.createLinearGradient(0,s*n,0,(s+1/6)*n);c.addColorStop(0,`rgba(3,3,10,0.75)`),c.addColorStop(.22,`rgba(3,3,10,0)`),c.addColorStop(.9,`rgba(160,190,255,0.10)`),c.addColorStop(1,`rgba(190,215,255,0.35)`),e.c.fillStyle=c,e.c.fillRect(o*n,s*n,n/6+1,n/6+1),e.h.fillStyle=`rgba(0,0,0,0.55)`,e.h.fillRect(o*n,s*n,n/6+1,n*.012)}},{bumps:3,dirt:.35,seed:31}),{color:e}),uo=(e=16777215)=>to(`timber`,()=>$a(`timber`,512,(e,t)=>{io(e,t,0,0,1,1,9);for(let t=0;t<9;t++)for(let n of[.06,.94])e.rect((t+.45)/9,n,.012,.012,789266,.2,.3)},{bumps:2.2,dirt:.45,grain:.2,stretch:9,seed:41}),{color:e}),fo=(e=13120028)=>to(`lacquer`,()=>$a(`lacquer`,512,(e,t)=>{e.rect(0,0,1,1,15920360,.6,.34);for(let n=0;n<90;n++){let n=t(),r=t(),i=.002+t()*.008,a=.01+t()**3*.12;e.rect(n,r,i,a,Ua(7164487,.6+t()*.6),.42,.85)}},{bumps:1.6,dirt:.4,grain:.12,stretch:7,drips:.25,seed:51,tint:[.75,.5,.5]}),{color:e}),po=(e=16777215)=>to(`stone`,()=>$a(`stone`,512,(e,t)=>{e.rect(0,0,1,1,8224912,.55,.8);for(let n=0;n<260;n++){let n=.002+t()*.007;e.rect(t(),t(),n,n,Ua(8224912,.5+t()*.9),.4+t()*.3,.8)}for(let n=0;n<26;n++)for(let n=0,r=t(),i=t();n<24;n++){let n=.004+t()*.013;e.rect(r+t()*.09,i+t()*.06,n,n,Ua(5139004,.5+t()*.7),.66,.95)}},{bumps:1.8,dirt:.5,grain:.2,drips:.3,seed:61}),{color:e}),mo=(e=0)=>to(`hall${e}`,()=>$a(`hall${e}`,1024,(t,n)=>{for(let t=0;t<e*5;t++)n();t.rect(0,0,1,1,[9143960,5988220][e%2],.45,.8),io(t,n,0,.72,1,.28,14,{colors:[4862764,5585199,4140073]});for(let r=0;r<2;r++){let i=r*.5+.045;if((r+e)%2==0)ao(t,n,i,.17,.41,.5,{cols:5,rows:4,warm:16762250,frame:2759448});else{let e=t.size,n=(i+.205)*e,r=.42*e;for(let[i,a,o]of[[t.c,`#2a1b18`,`#cdb48c`],[t.h,Wa(.75),Wa(.3)],[t.r,Wa(.5),Wa(.85)],[t.e,`#000`,Ua(16758898,.75)]])i.fillStyle=a,i.beginPath(),i.arc(n,r,.165*e,0,7),i.fill(),i.fillStyle=o,i.beginPath(),i.arc(n,r,.145*e,0,7),i.fill();for(let e of[-.075,0,.075]){let n=Math.sqrt(.145**2-e*e);t.rect(i+.2+e,.42-n,.01,n*2,2759448,.6,.6),t.rect(i+.205-n,.415+e,n*2,.01,2759448,.6,.6)}}t.shade(i,.13,.41,.58,.8,.012)}for(let e of[0,.105,.69])t.rect(0,e,1,.035,3482399,.9,.45);for(let e of[-.02,.48,.98])t.rect(e,0,.04,1,3810849,.95,.42),t.rect(e,0,.004,1,7031357,.97,.35)},{bumps:2.4,dirt:.32,drips:.12,seed:71+e}),{emissiveIntensity:.62}),ho=()=>to(`coffer`,()=>$a(`coffer`,512,(e,t)=>{io(e,t,0,0,1,1,8,{base:.25,colors:[6965822,6176824]}),e.shade(.05,.05,.9,.9,.9,.05);for(let t of[-.045,.955])e.rect(0,t,1,.09,8016452,.9,.5),e.rect(t,0,.09,1,8411208,.92,.5)},{bumps:1.1,dirt:.25,seed:81})),go=(e=16777215)=>to(`tatami`,()=>$a(`tatami`,512,(e,t)=>{for(let n=0;n<2;n++){for(let r=0;r<128;r++)e.rect(n/2,r/128,.5,1/128,Ua(9407068,.72+t()*.4),r%2?.6:.4,.8);for(let t of[n/2,n/2+.465]){e.rect(t,0,.035,1,1909576,.7,.75);for(let n=0;n<24;n++)e.rect(t+.011,(n+.25)/24,.013,.02,10259018,.72,.6)}}},{bumps:1.4,dirt:.3,grain:.1,seed:91}),{color:e}),_o=()=>$a(`paving`,1024,(e,t)=>{e.rect(0,0,1,1,1316380,.12,.9);for(let n=0;n<8;n++){let r=-t()*.15,i=r;for(;r<1+i;){let a=Math.min(.14+t()*.2,1+i-r),o=.62+t()*.6,s=[3882832,4408405,3554378,4604238][t()*4|0],c=.5+t()*.2,l=.5+t()*.2,u=a<.05?0:a-.009;for(let t of[0,1])u&&(e.rect(r+t+.003,n/8+.005,u,1/8-.01,Ua(s,o),c,l),e.rect(r+t+.003,n/8+.005,u,.004,Ua(s,o*1.5),c+.05,l-.1),e.rect(r+t+.003,(n+1)/8-.011,u,.006,Ua(s,o*.5),c-.12,l));r+=a}for(let r=0;r<90;r++){let r=.002+t()*.006;e.rect(t(),n/8-r/2+(t()-.5)*.012,r*2,r,Ua(4151860,.5+t()*.8),.45,.95)}}},{bumps:2.6,dirt:.45,grain:.18,seed:101}),vo=()=>$a(`floorboards`,1024,(e,t)=>{for(let n=0;n<16;n++){let r=t(),i=.75+t()*.5;for(let[a,o,s]of[[0,r,i],[r,1-r,i*(.75+t()*.5)]]){e.rect(n/16,a,1/16,o,Ua(7227448,s),.6,.42);for(let r=0;r<7;r++)e.rect((n+t()*.95)/16,a,.002+t()*.003,o,Ua(5913390,s*(.75+t()*.45)),.58,.46);e.rect(n/16,a,1/16,.003,854025,.25,.8)}e.rect(n/16,0,.0035,1,722696,.2,.8)}},{bumps:.55,dirt:.3,grain:.05,stretch:9,seed:111}),H={vermilion:14697770,amber:16752970,ink:1380892,gold:14263361,magenta:16723858,cyan:2348543,violet:10116351,jade:3666096},yo=()=>Ta(H.ink,{rough:.38,metal:.35}),bo=()=>Ta(H.gold,{rough:.32,metal:.85});function U(e,t,n,r=0,i=0,a=0,o=0,s=0,c=0){let l=new z(t,n);return l.position.set(r,i,a),l.rotation.set(o,s,c),e.add(l),l}var xo=(e,t,n,r=1)=>new P(e,t,n,r);function So(e,t,n,r,i=r,a=0,o=0){let s=xo(e,t,n),c=s.attributes.uv,l=[[n,t],[n,t],[e,n],[e,n],[e,t],[e,t]];for(let e=0;e<6;e++)for(let t=0;t<4;t++){let n=e*4+t,s=e===2||e===3;c.setXY(n,c.getX(n)*l[e][0]/r+a,c.getY(n)*l[e][1]/(s?r:i)+(s?0:o))}return s}function Co(e,t,n,r,i=14){let a=xo(e,t,n,i),o=a.attributes.position;for(let t=0;t<o.count;t++){let n=Math.abs(o.getX(t))/(e/2);o.setY(t,o.getY(t)+r*n**3)}return a.computeVertexNormals(),a}var wo=new Map;function To(e,t,{down:n=!0,sub:r=``,bright:i=1,paper:a=!1}={}){let o=[e,t,n,r,i,a].join();if(wo.has(o))return wo.get(o);let s=[...e].length,c=document.createElement(`canvas`);c.width=n?128:128*s+40,c.height=n?128*s+(r?60:24):128+(r?40:0);let l=c.getContext(`2d`),u=`#`+t.toString(16).padStart(6,`0`);l.fillStyle=a?u:`#07060d`,l.fillRect(0,0,c.width,c.height),a||(l.strokeStyle=u,l.lineWidth=5,l.shadowColor=u,l.shadowBlur=14,l.strokeRect(8,8,c.width-16,c.height-16)),l.textAlign=`center`,l.textBaseline=`middle`,l.font=`900 94.72px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP","Noto Sans JP","Droid Sans Fallback",sans-serif`,[...e].forEach((e,t)=>{let r=n?c.width/2:20+128*(t+.5),i=n?12+128*(t+.5):66;a?(l.fillStyle=`#1a0503`,l.fillText(e,r,i)):(l.shadowColor=u,l.shadowBlur=26,l.fillStyle=u,l.fillText(e,r,i),l.fillText(e,r,i),l.shadowBlur=0,l.globalAlpha=.4,l.fillStyle=`#fff`,l.font=l.font.replace(`900`,`600`),l.fillText(e,r,i),l.globalAlpha=1,l.font=l.font.replace(`600`,`900`))}),r&&(l.shadowBlur=8,l.fillStyle=u,l.font=`700 ${n?17:26}px Orbitron,sans-serif`,l.fillText(r,c.width/2,c.height-(n?32:22),c.width-22));let d=new Ke(c);d.colorSpace=rt,d.anisotropy=4;let f=new At({color:0,emissive:16777215,emissiveMap:d,emissiveIntensity:i,roughness:.4});return f.userData.aspect=c.width/c.height,wo.set(o,f),f}function Eo(e,t,n,{flat:r=!1,...i}={}){let a=new T,o=To(e,t,i),s=n*o.userData.aspect;if(U(a,xo(s+.1,n+.1,.14),yo()),U(a,new ie(s,n),o,0,0,.075),r)return a;U(a,new ie(s,n),o,0,0,-.075,0,Math.PI);let c=new T;return a.rotation.y=Math.PI/2,c.add(a),c}function Do(e,t,{r:n=.3,neon:r=H.magenta,text:i=``,slim:a=!1,over:o=.16}={}){let s=new T,c=fo(H.vermilion),l=e*(1+o);for(let i of[-1,1]){let o=new p(n*.86,n,t+.6,14);if(o.attributes.uv.array.forEach((e,r,i)=>{i[r]=r%2?e*t/2:e*n*4}),U(s,o,c,i*e/2,(t+.6)/2,0),U(s,new p(n*1.12,n*1.18,.5,14),yo(),i*e/2,.25,0),U(s,new x(n*1.02,.025,5,18),Ea(r,1.7),i*e/2,.62,0,Math.PI/2),U(s,new p(n*1.02,n*1.02,.14,14),bo(),i*e/2,t-.32,0),!a)for(let r of[-1,1])U(s,xo(n*.8,.34,.16),c,i*(e/2+n*1.3),t,r*.02)}let u=a?.7:1;if(U(s,So(e+n*3.2,.3*u,n*.95,2),c,0,t,0),U(s,Co(l,.3*u,n*1.5,.22*u),c,0,t+.62*u,0),U(s,Co(l*1.05,.2*u,n*2.1,.3*u),yo(),0,t+.86*u,0),U(s,Co(l*.98,.035,n*1.56,.2*u),Ea(r,1.7),0,t+.455*u,0),i){let e=Eo(i,H.gold,.8,{flat:!0,bright:1.1});e.position.set(0,t+.3,n*.75);let r=e.clone();r.position.z*=-1,r.rotation.y=Math.PI,s.add(e,r)}return s}function Oo(e,t,n,r,{flare:i=.45,neon:a=null,keep:o=.12,tint:s}={}){let c=new T,l=[],u=[],d=[],f=e/2+n,p=t/2+n,m=Math.max(e*o,f-Math.min(f,p)+.05),h=Math.max(t*o,p-Math.min(f,p)+.05),g=(e,t,n)=>{let a=e%2?p:f,o=e%2?f:p,s=e%2?h:m,c=e%2?m:h,l=(a+(s-a)*n)*t,u=o+(c-o)*n,d=r*(n**1.6*.75+n*.25)+i*Math.abs(t)**4*(1-n)**2;return e===0?[l,d,u]:e===1?[u,d,-l]:e===2?[-l,d,-u]:[-u,d,l]};for(let i=0;i<4;i++){let o=(i%2?p:f)*2,s=Math.hypot(n+Math.min(f,p),r);for(let n=0;n<8;n++)for(let r=0;r<4;r++){let a=n/8*2-1,c=(n+1)/8*2-1,m=r/4,h=(r+1)/4,_=[[a,m],[c,m],[c,h],[a,m],[c,h],[a,h]];for(let[e,t]of _){let n=g(i,e,t);l.push(...n),u.push(e*(1-t*.5)*o/3.2,t*s/1.6)}if(r===0)for(let[n,r]of[[a,0],[c,1],[c,0],[a,0],[a,1],[c,1]]){let a=g(i,n,0);r&&(a[0]*=e/2/f,a[2]*=t/2/p,a[1]=.02),a[1]-=.1,d.push(...a)}}for(let e=0;e<8;e++)for(let[t,n]of[[0,-.1],[1,-.1],[1,0],[0,-.1],[1,0],[0,0]]){let r=g(i,(e+t)/8*2-1,0);r[1]+=n,d.push(...r)}if(a)for(let e=0;e<8;e++){let t=g(i,e/8*2-1,0),n=g(i,(e+1)/8*2-1,0),r=new R(n[0]-t[0],n[1]-t[1],n[2]-t[2]);U(c,xo(.045,.045,r.length()),Ea(a,1.6),(t[0]+n[0])/2,(t[1]+n[1])/2-.12,(t[2]+n[2])/2).quaternion.setFromUnitVectors(ko,r.normalize())}}let _=(e,t)=>{let n=new mt;return n.setAttribute(`position`,new ye(e,3)),n.setAttribute(`uv`,new ye(t??new Float32Array(e.length/3*2),2)),n.computeVertexNormals(),n};U(c,_(l,u),lo(s)),U(c,_(d),Ta(2891036,{rough:.7})),U(c,xo(m*2+.3,.22,h*2+.3),lo(s),0,r+.06,0);for(let e of[-1,1])m>h&&U(c,xo(.18,.5,.26),bo(),e*(m+.1),r+.3,0,0,0,-e*.3);return c}var ko=new R(0,0,1);function Ao(e,t,{rise:n=t*.55,neon:r=null,brackets:i=!0}={}){let a=new T,o=xo(e,.09,Math.hypot(t,n),Math.max(4,Math.round(e/1.2))),s=o.attributes.uv,c=o.attributes.position;for(let e=0;e<s.count;e++)s.setXY(e,c.getX(e)/1.6,c.getZ(e)/-1.6);if(U(a,o,lo(),0,n/2,t/2,Math.atan2(n,t)),U(a,xo(e,.1,.07),Ta(2891036),0,-.06,t-.05),r&&U(a,xo(e,.035,.035),Ea(r,1.6),0,-.13,t-.05),i)for(let r=-e/2+.6;r<=e/2-.5;r+=2.4)U(a,xo(.09,.09,t*.95),Ta(3810849),r,n*.25,t*.45,.32);return a}var jo=new Re([[0,-.5],[.24,-.49],[.4,-.32],[.47,0],[.4,.32],[.24,.49],[0,.5]].map(e=>new Ct(...e)),Va.light?7:12),Mo=new Map;function No(e,t){let n=e+t;if(!Mo.has(n)){let r=document.createElement(`canvas`);r.width=r.height=256;let i=r.getContext(`2d`),a=`#`+t.toString(16).padStart(6,`0`),o=i.createLinearGradient(0,0,0,256);o.addColorStop(0,`#2a0a04`),o.addColorStop(.25,a),o.addColorStop(.6,`#ffe2b0`),o.addColorStop(.8,a),o.addColorStop(1,`#3a1206`),i.fillStyle=o,i.fillRect(0,0,256,256),i.fillStyle=`rgba(40,8,0,0.4)`;for(let e=6;e<256;e+=17)i.fillRect(0,e,256,3);i.fillStyle=`#240703`,i.font=`900 78px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Hiragino Sans",sans-serif`,i.textAlign=`center`,i.textBaseline=`middle`;for(let t of[64,192])[...e].forEach((e,n,r)=>i.fillText(e,t,128+(n-(r.length-1)/2)*74,84));let s=new Ke(r);s.colorSpace=rt,Mo.set(n,new At({color:0,emissive:16777215,emissiveMap:s,emissiveIntensity:1.15,roughness:.9}))}return Mo.get(n)}function Po(e=.6,{color:t=16738858,text:n=`月`,turn:r=0}={}){let i=new T,a=e*.95;U(i,jo.clone().scale(a,e,a),No(n,t),0,-e*.62,0,0,r,0);for(let t of[-.12,-1.12])U(i,new p(a*.27,a*.27,e*.1,10),yo(),0,t*e,0);return U(i,new p(.008,.02,e*.34,5),Ta(11019802),0,-1.32*e,0),i}function Fo(e,t,n,{size:r=.46,sag:i=.7,colors:a=[16738858,16730682,16752704],texts:o=[`月`,`狐`,`祭`]}={}){let s=new T,c=new R(...e),l=new R(...t),u=e=>c.clone().lerp(l,e).setY(c.y+(l.y-c.y)*e-i*4*e*(1-e));U(s,new ve(new Oe([0,.25,.5,.75,1].map(u)),14,.014,4),yo());for(let e=0;e<n;e++){let t=Po(r,{color:a[e%a.length],text:o[e%o.length],turn:e});t.position.copy(u((e+.7)/(n+.4))),s.add(t)}return s}function Io(e=H.cyan,t=4.3){let n=new T;U(n,So(.17,t,.17,.6,2),uo(11571336),0,t/2,0),U(n,xo(.28,.35,.28),po(),0,.17,0),U(n,Co(1.5,.11,.13,.12),fo(H.vermilion),.45,t-.12,0),U(n,xo(.03,t*.55,.03),Ea(e,1.5),.1,t*.48,0);let r=Oo(.3,.3,.22,.24,{flare:.08});r.position.set(0,t+.02,0),n.add(r);let i=Po(.55,{text:`灯`});return i.position.set(.95,t-.14,0),n.add(i),n}function Lo(e,t,n,r,i,a=0){let o=new T,s=(e-r.w)/2,c=mo(a),l=uo(13150364),u=t-r.y-r.h;for(let e of[-1,1])U(o,So(s,t,n,4,4,e<0?0:.5),c,e*(r.w+s)/2,t/2,0);U(o,So(r.w,r.y,n,2),l,0,r.y/2,0),u>.01&&U(o,So(r.w,u,n,4,4,0,(t-u)/4),c,0,t-u/2,0);let d=fo(H.vermilion);for(let e of[-1,1])U(o,xo(.16,r.h+.3,n+.1),d,e*r.w/2,r.y+r.h/2,0);for(let e of[r.y,r.y+r.h]){U(o,xo(r.w+.4,.14,n+.12),d,0,e,0);for(let t of[-1,1])U(o,xo(r.w,.03,.03),Ea(i,1.5),0,e-.09,t*(n/2+.05))}for(let e=1;e<Math.round(r.w/1.4);e++)U(o,xo(.05,r.h,.06),yo(),-r.w/2+e*r.w/Math.round(r.w/1.4),r.y+r.h/2,0);return U(o,xo(r.w,.05,.06),yo(),0,r.y+r.h*.72,0),o}function Ro(e=5,t=16740276){let n=Uo(e,{seed:5,spread:2.1,cards:70,lean:.1,color:t}),r=Ho(t).map,i=new L({color:H.cyan,wireframe:!0,transparent:!0,opacity:.07,blending:2,depthWrite:!1}),a=new L({map:r,transparent:!0,opacity:.26,blending:2,depthWrite:!1,side:2});return n.traverse(e=>{e.isMesh&&(e.material=e.material.map?a:i)}),n}var zo=new Map,Bo={value:0},Vo=e=>{Bo.value+=e};function Ho(e){if(zo.has(e))return zo.get(e);let t=document.createElement(`canvas`);t.width=t.height=256;let n=t.getContext(`2d`),r=new B(e),i=new B,a={},o=17,s=()=>(o=o*16807%2147483647)/2147483647;r.getHSL(a);for(let e=0;e<150;e++){let t=s()*7,r=Math.sqrt(s())*104,o=11+s()*11;n.save(),n.translate(128+Math.cos(t)*r,128+Math.sin(t)*r),n.rotate(s()*7),i.setHSL((a.h+(s()-.5)*.05+1)%1,a.s,a.l*(.45+e/150*.75)),n.fillStyle=`#`+i.getHexString(),n.beginPath();for(let e=0;e<10;e++){let t=e%2?o*.36:o,r=e/10*Math.PI*2;n.lineTo(Math.cos(r)*t,Math.sin(r)*t)}n.fill(),n.restore()}let c=new Ke(t);c.colorSpace=rt;let l=new At({map:c,alphaTest:.5,side:2,roughness:.7,emissive:e,emissiveMap:c,emissiveIntensity:.2});return l.onBeforeCompile=e=>{e.uniforms.uWind=Bo,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
uniform float uWind;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
float gust = sin(uWind * 1.3 + position.x * 0.7 + position.z * 0.5) + 0.5 * sin(uWind * 3.1 + position.y * 2.0 + position.x * 2.0);
transformed += vec3(0.05, 0.015, 0.04) * gust;`)},zo.set(e,l),l}function Uo(e=4.6,{color:t=15745052,seed:n=1,spread:r=1.7,cards:i=46,lean:a=.5}={}){let o=new T,s=n*733+5,c=()=>(s=s*16807%2147483647)/2147483647,l=Ta(3877418,{rough:.9,flat:!1}),u=new R(a,e,(c()-.5)*.6),d=(e,t,n)=>{let r=new Oe(e),i=new ve(r,8,1,6),a=i.attributes.position,s=new R;for(let e=0;e<a.count;e++){let i=Math.floor(e/7)/8,o=t+(n-t)*i;r.getPointAt(i,s),a.setXYZ(e,s.x+(a.getX(e)-s.x)*o,s.y+(a.getY(e)-s.y)*o,s.z+(a.getZ(e)-s.z)*o)}U(o,i,l)};d([new R,new R(.03,e*.3,0),new R(-.05,e*.55,.05),u],.15,.06);let f=Ho(t);for(let t=0;t<5;t++){let n=t*1.26+c(),s=r*(.6+c()*.5),l=new R(-.04,e*(.56+t*.07),.04),u=new R(Math.cos(n)*s+a*.6,e*(.82+c()*.28),Math.sin(n)*s);d([l,l.clone().lerp(u,.5).setY(l.y+(u.y-l.y)*.75),u],.05,.015);for(let e=0;e<i/5;e++){let e=1+c()*.8;U(o,new ie(e,e),f,u.x+(c()-.5)*2,u.y+(c()-.3)*.95,u.z+(c()-.5)*2,(c()-.5)*2.4,c()*6,c()*6)}}return o}function Wo(e,t,n,r=H.amber,i=`月`){let a=new T,o=Ta(2302510,{rough:.42,metal:.75});U(a,So(e-.03,t-.03,n-.03,1.6,1.6,e),uo(13672592),0,t/2,0);for(let r of[.06,t-.05])for(let t of[-1,1])U(a,xo(e+.01,.1,.09),o,0,r,t*(n/2-.04)),U(a,xo(.09,.1,n+.01),o,t*(e/2-.04),r,0);for(let r of[-1,1])for(let i of[-1,1]){U(a,xo(.1,t,.1),o,r*(e/2-.04),t/2,i*(n/2-.04));for(let o of[.06,t-.06])U(a,xo(.17,.12,.17),bo(),r*(e/2-.07),o,i*(n/2-.07))}let s=e>=n,c=To(i,r,{bright:1.25}),l=Math.min(.5,t*.55),u=s?e:n;for(let i of[-1,1]){let o=i*((s?n:e)/2+.012),d=s?i>0?0:Math.PI:i*Math.PI/2;U(a,new ie(l*.85,l),c,s?0:o,t*.53,s?o:0,0,d,0);for(let e of[-1,1]){let n=e*u*.32;U(a,s?xo(u*.16,.03,.02):xo(.02,.03,u*.16),Ea(r,1.5),s?n:o,t*.53,s?o:n)}}return a}function Go(e,t,n,r=H.cyan){let i=new T,a=e>=n,o=a?e:n,s=a?n:e,l=new T,u=new re([[-s/2,0],[s/2,0],[s/2,t*.25],[s*.3,t*.86],[-s*.3,t*.86],[-s/2,t*.25]].map(e=>new Ct(...e))),d=new c(u,{depth:o,bevelEnabled:!1});d.translate(0,0,-o/2),d.attributes.uv.array.forEach((e,t,n)=>{n[t]=e/2}),U(l,d,po());let f=new re([[-s*.42,t*.84],[s*.42,t*.84],[s*.4,t*.88],[0,t],[-s*.4,t*.88]].map(e=>new Ct(...e))),p=new c(f,{depth:o,bevelEnabled:!1});p.translate(0,0,-o/2),p.attributes.uv.array.forEach((e,t,n)=>{n[t]=e/1.6}),U(l,p,lo());for(let e of[-1,1])U(l,xo(.03,.035,o*.94),Ea(r,1.6),e*s*.36,t*.8,0);return a&&(l.rotation.y=Math.PI/2),i.add(l),i}function Ko(e,t,n,r,i,a=0){let o=new T,s=t/(r+.6);for(let t=0;t<r;t++){let r=1-t*.11,c=e*r,l=n*r;U(o,So(c,s,l,10,10,t*.25),so(a),0,(t+.5)*s,0);let u=Oo(c,l,1*r,s*.42,{neon:i,flare:.6,keep:.7});u.position.y=(t+1)*s-s*.34,o.add(u)}let c=Oo(e*(1.05-r*.11),n*(1.05-r*.11),1,s*.75,{neon:i,flare:.7});c.position.y=r*s,o.add(c),U(o,new p(.03,.09,s*1.1,6),bo(),0,r*s+s*1.2,0);for(let e=0;e<4;e++)U(o,new x(.3-e*.05,.035,5,12),Ea(i,1.4),0,r*s+s*(.95+e*.17),0,Math.PI/2);return o}function qo(e,t,n,r,i=0,a=``){let o=new T;U(o,So(e,t,n,16,16,i*.3),co(i),0,t/2,0),U(o,xo(e*.72,2.4,n*.72),Ta(1381407),0,t+1.2,0);for(let i of[-1,1])U(o,xo(.1,t*.92,.1),Ea(r,1.3),i*e/2,t*.5,n/2),U(o,xo(.1,t*.92,.1),Ea(r,1.3),i*e/2,t*.5,-n/2);if(U(o,new p(.04,.08,5,5),yo(),e*.2,t+4.4,0),U(o,new C(.16,6,4),Ea(Ca.teamRed,2.5),e*.2,t+7,0),a)for(let i=0;i<4;i++){let s=Eo(a,r,Math.min(t*.5,11),{flat:!0,bright:.7}),c=i*Math.PI/2;s.position.set(Math.sin(c)*(e/2+.1),t*.62,Math.cos(c)*(n/2+.1)),s.rotation.y=c,o.add(s)}return o}function Jo(e=H.jade){let t=new T,n=po(13947614),r=fo(14168092),i=(e,r,i,a,o=1,s=1,c=1,l=0,u=0)=>U(t,new C(e,12,9).scale(o,s,c),n,r,i,a,l,0,u);i(.3,0,.28,-.12,.95,.95,1.1),i(.24,0,.62,.06,.88,1.5,.85,.22);for(let r of[-1,1])U(t,new p(.06,.05,.62,8),n,r*.11,.31,.22,-.05),i(.07,r*.11,.045,.27,1,.65,1.5),i(.13,r*.23,.13,.02,.7,.8,1.7),U(t,new u(.075,.27,5),n,r*.1,1.33,.04,-.12,0,-r*.16),U(t,new C(.02,6,4).scale(1.9,.7,.8),Ea(e,2.4),r*.078,1.13,.265,0,0,r*.5);i(.17,0,1.12,.12,.98,.92,1.05),U(t,new u(.088,.3,8),n,0,1.06,.37,Math.PI/2+.12),U(t,new x(.17,.05,7,16),r,0,.92,.08,Math.PI/2-.25),U(t,xo(.24,.26,.03),r,0,.76,.3,-.16);for(let e=0;e<3;e++){let t=(e-1)*.42;i(.12,Math.sin(t)*.42,.72+Math.cos(t)*.1,-.44,.8,3.1,.8,-.2,-t)}return t}function Yo(e,t=.9,n=H.magenta){let r=new T,i=fo(H.vermilion),a=Math.max(2,Math.round(e/1.6)+1);for(let n=0;n<a;n++){let o=-e/2+e*n/(a-1);U(r,xo(.1,t+.08,.1),i,o,(t+.08)/2,0),U(r,new C(.075,8,6),bo(),o,t+.15,0)}return U(r,xo(e,.08,.1),i,0,t-.02,0),U(r,xo(e,.05,.06),i,0,t*.45,0),U(r,xo(e,.025,.03),Ea(n,1.6),0,t-.09,0),r}var Xo=new L,Zo=class{constructor(e){this.scene=e,no(),this.hitObjects=[],this.decor=new T,this._updaters=[]}collider(e,t,n,r,i,a){let o=new z(new P(r,i,a),Xo);return o.position.set(e,t,n),o.layers.set(1),o.updateMatrixWorld(),o.matrixAutoUpdate=!1,this.scene.add(o),this.hitObjects.push(o),o}place(e,t=0,n=0,r=0,i=0){return e.position.set(t,n,r),e.rotation.y=i,this.decor.add(e),e}cover(e,t,n,r,i,a,o,s=!1){let c=this.collider(t,n+a/2,r,i,a,o);return e.userData.breakable={collider:c,sloped:s},this.place(e,t,n,r)}effect(e){return this.scene.add(e),this.onUpdate(e.userData.update),e}onUpdate(e){this._updaters.push(e)}update(e){Vo(e);for(let t of this._updaters)t(e)}finish(){let e=Oa(this.decor);this.scene.add(e),this.decor=e,this.breakables=e.userData.breakables}keyLight(e,t,n,r){let i=new ae(e,t);i.position.copy(n).multiplyScalar(80),i.castShadow=!0,i.shadow.mapSize.setScalar(1024);let a=i.shadow.camera;return a.left=a.bottom=-r,a.right=a.top=r,a.near=1,a.far=220,i.shadow.bias=-5e-4,i.shadow.normalBias=.04,this.scene.add(i,i.target),i}pointLight(e,t,n,r,i,a){let o=new it(e,t,n,1.6);return o.position.set(r,i,a),this.scene.add(o),o}};function Qo(e,t,n,r=0,i=0,a=0,o=0,s=0,c=0){let l=new z(t,n);return l.position.set(r,i,a),l.rotation.set(o,s,c),e.add(l),l}new At({color:Ca.hullLight,roughness:.5,flatShading:!0,side:2});var $o=(e,t,n)=>new P(e,t,n),es=(e,t,n,r=8)=>new p(e,t,n,r);function ts(e,t=Ca.glowBlue,{alongX:n=!1,width:r=.12,height:i=.04,intensity:a=1.8}={}){let o=new T;return Qo(o,n?$o(e,i,r):$o(r,i,e),Ea(t,a),0,i/2,0),o}function ns(e,t=Ca.glowBlue,n=.12,r=1.8){let i=new T;return Qo(i,new x(e,n,4,24),Ea(t,r),0,0,0,Math.PI/2),Qo(i,new x(e+n*2.2,n*.9,4,24),Ta(Ca.hullDark),0,0,0,Math.PI/2),i}function rs(e=Ca.neonPink){let t=new T,n=new He(.75,2.3,3,8);n.rotateZ(Math.PI/2),n.scale(1,.62,1.15),Qo(t,n,Ta(e,{rough:.35,metal:.3}),0,.9,0);let r=new C(.75,8,5,0,Math.PI*2,0,Math.PI/2);r.scale(1.4,.75,1),Qo(t,r,Da(10479871,.55),-.15,1.2,0),Qo(t,$o(3.2,.08,1.7),Ea(Ca.glowBlue,2.5),0,.45,0);for(let e of[-1,1])Qo(t,es(.28,.32,.5,8),Ta(Ca.hullDark),1.5,.85,e*.75,0,0,Math.PI/2),Qo(t,es(.2,.2,.05,8),Ea(Ca.glowOrange,3),1.77,.85,e*.75,0,0,Math.PI/2),Qo(t,$o(.1,.12,.3),Ea(16773824,3),-1.85,.9,e*.45);return t.userData.dynamic=!0,t}var is=2,as=`
  uniform sampler2D uMirrorTex;
  uniform float uMirror, uTime, uWet, uRain, uShine;
  uniform vec4 uLampAt[LAMPS]; uniform vec3 uLampColor[LAMPS];
  varying vec4 vMirrorUv;
  varying vec3 vFloorPos;
  float puddle; vec2 ripple;
  float fh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float fn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(fh(i), fh(i + vec2(1, 0)), f.x), mix(fh(i + vec2(0, 1)), fh(i + vec2(1, 1)), f.x), f.y); }
  // Rings from raindrops: one drop per cell, each on its own clock.
  vec2 rings(vec2 p, float t) {
    vec2 c = floor(p), q = fract(p) - 0.5; float h = fh(c + 7.7), n = floor(t + h), a = fract(t + h);
    q -= (vec2(fh(c + n), fh(c + n + 3.1)) - 0.5) * 0.5;
    float d = length(q), w = d - a * 0.42;
    return (d > 0.001 ? q / d : vec2(0)) * sin(w * 62.0) * smoothstep(0.075, 0.0, abs(w)) * (1.0 - a) * (1.0 - a);
  }
`,os=class{constructor(e,t,n,{wet:r=1,rain:i=0,shine:a=.35,color:o=16777215,lamps:s=[]}={}){this.scene=e,this.height=t,this.uniforms={uMirrorTex:{value:null},uMirror:{value:0},uTime:{value:0},uWet:{value:r},uRain:{value:i},uShine:{value:a},uMirrorMatrix:{value:new Ve},uLampAt:{value:s.map(e=>new yt(e[0],e[1],e[2],e[3]))},uLampColor:{value:s.map(e=>new B(e[4]))}},this.material=new At({...n,color:o,roughness:1,metalness:0}),this.material.onBeforeCompile=e=>{Object.assign(e.uniforms,this.uniforms),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
uniform mat4 uMirrorMatrix; varying vec4 vMirrorUv; varying vec3 vFloorPos;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vFloorPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vMirrorUv = uMirrorMatrix * vec4(vFloorPos, 1.0);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n#define LAMPS ${s.length}\n${as}`).replace(`#include <map_fragment>`,`#include <map_fragment>
          vec2 fp = vFloorPos.xz;
          puddle = uWet * smoothstep(0.50, 0.66, fn(fp * 0.23 + 3.0) * 0.65 + fn(fp * 0.9) * 0.35);
          float far = smoothstep(26.0, 8.0, length(vViewPosition));
          ripple = uRain * far * (rings(fp * 1.7, uTime * 1.3) + rings(fp * 2.6 + 4.3, uTime * 1.7));
          diffuseColor.rgb *= (0.8 + 0.4 * fn(fp * 0.11)) * mix(1.0, 0.5, max(puddle, uWet * 0.35));`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor * mix(1.0, 0.62, uWet), 0.2, puddle);`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(0.3)); reflectedLight.indirectSpecular = min(reflectedLight.indirectSpecular, vec3(0.12)); // no burnt-out hot spots`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
          vec3 upView = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          normal = normalize(mix(normal, upView, puddle * 0.94) + (viewMatrix * vec4(ripple.x, 0.0, ripple.y, 0.0)).xyz * 0.16 * puddle);`).replace(`#include <opaque_fragment>`,`
          if (uMirror > 0.0) {
            vec3 nw = (vec4(normal, 0.0) * viewMatrix).xyz;
            vec2 at = vMirrorUv.xy / vMirrorUv.w + nw.xz * vec2(0.10, 0.16);
            float blur = mix(0.022, 0.0015, puddle) * clamp(9.0 / vMirrorUv.w, 0.25, 1.6);
            vec3 seen = vec3(0.0);
            for (int i = -2; i <= 2; i++) seen += texture2D(uMirrorTex, clamp(at + vec2(float(i) * 0.35, float(i)) * blur, 0.002, 0.998)).rgb * (i == 0 ? 0.32 : 0.17);
            float facing = clamp(dot(normalize(vViewPosition), upView), 0.0, 1.0);
            float fres = 0.10 + 0.90 * pow(1.0 - facing, 3.0);
            outgoingLight = mix(outgoingLight, min(seen, vec3(4.0)), clamp(fres * mix(uShine, 0.95, puddle), 0.0, 0.92) * uMirror);
          } else { // no mirror: just the lamps, as streaks of light in the wet
            vec3 nw = (vec4(normal, 0.0) * viewMatrix).xyz, ray = reflect(normalize(vFloorPos - cameraPosition), normalize(nw)), sum = vec3(0.0);
            for (int i = 0; i < LAMPS; i++) {
              vec3 to = uLampAt[i].xyz - vFloorPos; float along = max(dot(to, ray), 0.0);
              vec3 off = to - ray * along; off.y *= 0.45;
              sum += uLampColor[i] * exp(-dot(off, off) / (uLampAt[i].w * uLampAt[i].w)) * smoothstep(34.0, 6.0, along);
            }
            outgoingLight += sum * mix(uShine * 0.45, 0.8, puddle);
          }
          #include <opaque_fragment>`)},this._camera=new g,this._camera.layers.set(is),this._size=new Ct,this._plane=new m,this._busy=!1}reflect(...e){for(let t of e)t.traverse(e=>e.layers.enable(is))}attach(e){e.traverse(e=>e.layers.disable(is)),e.onBeforeRender=(e,t,n)=>this._draw(e,t,n)}update(e){this.uniforms.uTime.value+=e}_draw(e,t,n){if(this._busy||t!==this.scene)return;let r=Va.mirror&&Va.quality>=2,i=ss.setFromMatrixPosition(n.matrixWorld);if(this.uniforms.uMirror.value=r&&i.y>this.height?1:0,!this.uniforms.uMirror.value)return;this._target||(this._target=new Me(8,8,{type:gt}),this.uniforms.uMirrorTex.value=this._target.texture,t.traverse(e=>{e.isLight&&e.layers.enable(is)})),e.getDrawingBufferSize(this._size);let a=Math.min(.5,960/this._size.x),o=Math.max(8,Math.round(this._size.x*a)),s=Math.max(8,Math.round(this._size.y*a));(this._target.width!==o||this._target.height!==s)&&this._target.setSize(o,s);let c=this._camera,l=cs.set(0,0,-1).transformDirection(n.matrixWorld),u=ls.set(0,1,0).transformDirection(n.matrixWorld);c.position.set(i.x,2*this.height-i.y,i.z),c.up.set(u.x,-u.y,u.z),c.lookAt(c.position.x+l.x,c.position.y-l.y,c.position.z+l.z),c.updateMatrixWorld(),c.projectionMatrix.copy(n.projectionMatrix),this.uniforms.uMirrorMatrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse),this._plane.setComponents(0,1,0,-this.height).applyMatrix4(c.matrixWorldInverse);let d=c.projectionMatrix.elements,f=this._plane.normal,p=us.set(f.x,f.y,f.z,this._plane.constant),m=ds.set((Math.sign(p.x)+d[8])/d[0],(Math.sign(p.y)+d[9])/d[5],-1,(1+d[10])/d[14]);p.multiplyScalar(2/p.dot(m)),d[2]=p.x,d[6]=p.y,d[10]=p.z+1,d[14]=p.w;let h=e.getRenderTarget(),g=e.shadowMap.autoUpdate;this._busy=!0,e.shadowMap.autoUpdate=!1,e.setRenderTarget(this._target),e.clear(),e.render(t,c),e.shadowMap.autoUpdate=g,e.setRenderTarget(h),this._busy=!1}},ss=new R,cs=new R,ls=new R,us=new yt,ds=new yt;function fs(e,t,n){let r=new Ee;r.setAttribute(`position`,new ye(t,3));let i=new Float32Array(e*4);for(let e=0;e<i.length;e++)i[e]=Math.random();return r.setAttribute(`seed`,new Ce(i,4)),n&&r.setIndex(n),r.instanceCount=e,r}function ps(e,t,n,r,i=2){let a=new z(e,new k({vertexShader:t,fragmentShader:n,uniforms:{uTime:{value:0},...r},transparent:!0,depthWrite:!1,blending:i,side:2}));return a.frustumCulled=!1,a.renderOrder=3,a.userData.update=e=>{a.material.uniforms.uTime.value+=e},a}function ms({color:e=11126015,dry:t=[0,0,0]}={}){return ps(fs(Va.light?450:1500,[-1,0,0,1,0,0,-1,1,0,1,1,0],[0,1,2,2,1,3]),`
    attribute vec4 seed; uniform float uTime; uniform vec3 uDry; varying float vA; varying float vY;
    void main() {
      const float R = 13.0; const float H = 13.0;
      vec3 b = vec3(seed.x * R * 2.0, seed.y * H - uTime * (13.0 + seed.z * 5.0), seed.w * R * 2.0);
      vec3 p; p.xz = mod(b.xz - cameraPosition.xz, R * 2.0) - R + cameraPosition.xz;
      p.y = mod(b.y - cameraPosition.y, H) - H * 0.42 + cameraPosition.y;
      vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - p));
      vec3 q = p + side * position.x * 0.0045 + vec3(0.03, 1.0, 0.015) * position.y * (0.32 + seed.z * 0.3);
      float d = length(cameraPosition.xz - p.xz);
      vA = smoothstep(R, 6.0, d) * smoothstep(0.6, 2.2, d);
      if (p.y < 0.0 || (abs(p.x) < uDry.x && abs(p.z) < uDry.y && p.y < uDry.z)) vA = 0.0;
      vY = position.y;
      gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
    }`,`
    uniform vec3 uColor; uniform float uLight; varying float vA; varying float vY;
    void main() {
      gl_FragColor = vec4(uColor * vA * uLight * (0.25 + 0.75 * sin(vY * 3.14159)) * 0.26, 1.0);
      #include <colorspace_fragment>
    }`,{uColor:{value:new B(e)},uDry:{value:new R(...t)},uLight:{value:1}})}function hs(e){let t=document.createElement(`canvas`);t.width=t.height=64;let n=t.getContext(`2d`);if(n.translate(32,34),n.fillStyle=`#fff`,n.beginPath(),e)n.ellipse(0,0,14,24,0,0,7),n.fill(),n.globalCompositeOperation=`destination-out`,n.beginPath(),n.moveTo(0,-14),n.lineTo(-6,-30),n.lineTo(6,-30),n.fill();else{let e=[[0,-30],[21,-18],[27,6],[-27,6],[-21,-18]].sort((e,t)=>Math.atan2(e[1],e[0])-Math.atan2(t[1],t[0]));e.forEach(([t,r],i)=>{let[a,o]=e[(i+1)%5];n.lineTo(t,r),n.lineTo((t+a)*.17,(r+o)*.17+3)}),n.fill(),n.fillRect(-1,0,2,27)}return new Ke(t)}function gs({min:e,max:t,count:n=260,colors:r=[16734762,14034968,16753978],size:i=.09,fall:a=.55,petal:o=!1,light:s=1}){return ps(fs(Va.light?n*.4|0:n,[-1,-1,0,1,-1,0,-1,1,0,1,1,0],[0,1,2,2,1,3]),`
    attribute vec4 seed; uniform float uTime, uSize, uFall; uniform vec3 uMin, uMax; varying vec2 vUv; varying float vC, vL;
    mat3 turn(vec3 a, float r) { float s = sin(r), c = cos(r), o = 1.0 - c;
      return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c); }
    void main() {
      vec3 L = uMax - uMin; float t = uTime + seed.w * 60.0;
      vec3 p = seed.xyz * L;
      p.y -= t * uFall * (0.6 + seed.x * 0.8);
      p.x += t * 0.35 * uFall + sin(t * 0.9 + seed.z * 9.0) * 0.6; p.z += cos(t * 0.7 + seed.x * 9.0) * 0.6 + t * 0.12;
      p = mod(p, L) + uMin;
      vec3 n = mat3(turn(normalize(seed.zxy + 0.2), t * (0.8 + seed.y))) * (position * uSize * (0.7 + seed.z * 0.7));
      vUv = position.xy * 0.5 + 0.5; vC = seed.w; vL = 0.55 + 0.45 * sin(t * 2.0 + seed.x * 6.0);
      gl_Position = projectionMatrix * viewMatrix * vec4(p + n, 1.0);
    }`,`
    uniform sampler2D uLeaf; uniform vec3 uA, uB, uC; uniform float uLight; varying vec2 vUv; varying float vC, vL;
    void main() { if (texture2D(uLeaf, vUv).a < 0.5) discard; vec3 c = vC < 0.4 ? uA : vC < 0.75 ? uB : uC; gl_FragColor = vec4(c * vL * uLight, 1.0);
#include <colorspace_fragment>
 }`,{uLeaf:{value:hs(o)},uMin:{value:new R(...e)},uMax:{value:new R(...t)},uSize:{value:i},uFall:{value:a},uLight:{value:s},uA:{value:new B(r[0])},uB:{value:new B(r[1])},uC:{value:new B(r[2])}},1)}var _s=150,vs=150,ys=30,bs=e=>e*e*(3-2*e);function xs(e){let t=e/1e3%360;return t<_s?0:t<180?bs((t-_s)/ys):t<330?1:1-bs((t-_s-ys-vs)/ys)}var Ss=class{constructor(e){this._apply=e,this.fixed=null,this.update()}update(){let e=this.fixed??xs(Date.now());e!==this.night&&(this.night=e,this._apply(e,4*e*(1-e)))}},Cs=new B,ws=new B,Ts=(e,t,n,r,i=0,a=16747082)=>e.copy(Cs.set(t)).lerp(ws.set(n),r).lerp(ws.set(a),i*.6),Es=(e,t,n)=>e+(t-e)*n,Ds=Object.assign({});function Os(e){return Object.entries(Ds).find(([t])=>t.split(`/`).pop().startsWith(e))?.[1]??null}var ks=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww; // always at the far plane
  }
`,As=`
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uNebulaA;
  uniform vec3 uNebulaB;
  uniform float uStarDensity;
  varying vec3 vDir;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                   mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                   mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; } return v; }

  void main() {
    vec3 d = normalize(vDir);
    float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(uHorizon, uTop, smoothstep(0.35, 0.9, up));

    // Nebula band
    float n = fbm(d * 2.4 + vec3(3.1, 0.0, 1.7));
    float band = smoothstep(0.45, 0.85, n) * (0.55 + 0.45 * (1.0 - abs(d.y)));
    col += mix(uNebulaA, uNebulaB, fbm(d * 4.0)) * band * 0.55;

    // Stars: one candidate per grid cell, sharp round points
    vec3 p = d * uStarDensity;
    vec3 cell = floor(p);
    float h = hash(cell);
    if (h > 0.86) {
      vec3 c = cell + 0.5 + 0.35 * (vec3(hash(cell + 1.3), hash(cell + 2.7), hash(cell + 4.1)) - 0.5);
      float dist = length(p - c);
      float b = smoothstep(0.16, 0.0, dist) * (h - 0.86) / 0.14;
      vec3 tint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.85, 0.7), hash(cell + 9.0));
      col += tint * b * 2.2;
    }
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`,js=As.replace(`void main()`,`vec3 night()`).replace(`varying vec3 vDir;`,`uniform vec3 uSun; uniform float uTime, uNight; varying vec3 vDir;`).replace(`gl_FragColor = vec4(col, 1.0);`,`return col;`).replace(`#include <colorspace_fragment>`,``)+`
  vec3 day() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0), s = max(dot(d, uSun), 0.0), dusk = 4.0 * uNight * (1.0 - uNight);
    vec3 col = mix(vec3(0.62, 0.76, 0.86), vec3(0.01, 0.14, 0.64), pow(h, 0.55));
    col = mix(col, mix(vec3(1.0, 0.32, 0.10), vec3(0.16, 0.08, 0.34), smoothstep(0.0, 0.55, h)), dusk * 0.85);
    col += vec3(1.0, 0.72, 0.42) * pow(s, 7.0) * 0.28;
    vec2 q = d.xz / (h + 0.16);
    float c = fbm(vec3(q * 1.25 + uTime * 0.006, uTime * 0.004)), lit = fbm(vec3((q + uSun.xz * 0.22) * 1.25 + uTime * 0.006, uTime * 0.004));
    float cover = smoothstep(0.5, 0.66, c) * smoothstep(0.02, 0.2, d.y);
    vec3 cloud = mix(vec3(0.35, 0.45, 0.63), vec3(1.0, 0.96, 0.89), clamp(0.62 + (c - lit) * 3.2, 0.0, 1.0));
    cloud = mix(cloud, vec3(1.0, 0.34, 0.22) * (0.5 + c), dusk * 0.8);
    col = mix(col, cloud, cover * 0.88);
    return col + vec3(1.0, 0.92, 0.75) * (smoothstep(0.9993, 0.9997, s) * 4.0 + pow(s, 260.0) * 0.9) * (1.0 - uNight);
  }
  void main() {
    vec3 col = uNight >= 1.0 ? night() : uNight <= 0.0 ? day() : mix(day(), night(), smoothstep(0.35, 1.0, uNight));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`,Ms={moon_city:{top:394258,horizon:3805752,nebulaA:4860873,nebulaB:16723834,stars:140,earth:{pos:[-170,120,-330],r:46},sunDir:[.3,.86,.26]},space_station:{top:132112,horizon:398387,nebulaA:1920985,nebulaB:2345215,stars:170,earth:{pos:[320,-150,0],r:190},sun:[-350,160,260]}};function Ns(e,t){let n=Ms[t],r=new T;r.name=`sky`;let i=Os(t);if(i)new l().load(i,t=>{t.mapping=303,t.colorSpace=rt,e.background=t});else{let e=new k({vertexShader:ks,fragmentShader:n.sunDir?js:As,uniforms:{uTop:{value:new B(n.top)},uHorizon:{value:new B(n.horizon)},uNebulaA:{value:new B(n.nebulaA)},uNebulaB:{value:new B(n.nebulaB)},uSun:{value:new R(...n.sunDir??[0,1,0]).normalize()},uTime:{value:0},uNight:{value:0},uStarDensity:{value:n.stars}},side:1,depthWrite:!1}),t=new z(new C(450,32,16),e);t.renderOrder=-10,t.frustumCulled=!1,n.sunDir&&(t.userData.update=t=>{e.uniforms.uTime.value+=t}),r.add(t)}let a=Rs(n.earth.r,n.earth.pos);return n.sunDir&&a.traverse(e=>{e.material?.map&&(e.material.transparent=!0,e.material.depthWrite=!1,e.userData.full=e.material.opacity)}),r.add(a),n.sun&&r.add(zs(n.sun)),t===`moon_city`&&r.add(Bs()),e.add(r),{group:r,setNight:e=>{r.children[0].material.uniforms.uNight.value=e,a.traverse(t=>{t.userData.full&&(t.material.opacity=t.userData.full*(.45+.55*e))}),a.children.at(-1).visible=e>.7},sunDir:n.sunDir&&new R(...n.sunDir).normalize(),earthDir:new R(...n.earth.pos).normalize()}}function Ps(){let e=document.createElement(`canvas`);e.width=512,e.height=256;let t=e.getContext(`2d`);t.fillStyle=`#1f6fd6`,t.fillRect(0,0,512,256);let n=7,r=()=>(n=n*16807%2147483647)/2147483647;for(let e=0;e<7;e++){let n=r()*512,i=50+r()*156;t.fillStyle=e%3==0?`#e8c46a`:`#3fbf5a`;for(let e=0;e<14;e++)t.beginPath(),t.ellipse(n+(r()-.5)*90,i+(r()-.5)*50,12+r()*26,8+r()*18,r()*3,0,Math.PI*2),t.fill()}t.fillStyle=`#f2f7ff`,t.fillRect(0,0,512,16),t.fillRect(0,240,512,16);let i=new Ke(e);return i.colorSpace=rt,i}function Fs(){let e=document.createElement(`canvas`);e.width=512,e.height=256;let t=e.getContext(`2d`),n=11,r=()=>(n=n*16807%2147483647)/2147483647;t.fillStyle=`rgba(255,255,255,0.85)`;for(let e=0;e<70;e++)t.beginPath(),t.ellipse(r()*512,30+r()*196,20+r()*40,4+r()*6,0,0,Math.PI*2),t.fill();let i=new Ke(e);return i.colorSpace=rt,i}var Is=`
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.5);
    gl_FragColor = vec4(uColor * f * 2.0, f);
  }
`,Ls=`
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * normal;
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;function Rs(e,t){let n=new T;n.position.set(...t);let r=new z(new C(e,40,24),new At({map:Ps(),roughness:.8,fog:!1,emissive:666214,emissiveIntensity:.35}));r.rotation.z=.4,n.add(r);let i=new z(new C(e*1.015,40,24),new At({map:Fs(),transparent:!0,depthWrite:!1,roughness:1,fog:!1}));i.rotation.z=.4,n.add(i);let a=new z(new C(e*1.12,40,24),new k({vertexShader:Ls,fragmentShader:Is,uniforms:{uColor:{value:new B(5223679)}},transparent:!0,depthWrite:!1,blending:2,side:1}));return n.add(a),n.userData.update=e=>{r.rotation.y+=e*.01,i.rotation.y+=e*.014},n}function zs(e){let t=document.createElement(`canvas`);t.width=t.height=128;let n=t.getContext(`2d`),r=n.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,`rgba(255,255,240,1)`),r.addColorStop(.2,`rgba(255,230,170,0.9)`),r.addColorStop(1,`rgba(255,180,90,0)`),n.fillStyle=r,n.fillRect(0,0,128,128);let i=new Ke(t);i.colorSpace=rt;let a=new O(new ue({map:i,blending:2,depthWrite:!1,color:16777215,fog:!1}));return a.position.set(...e),a.scale.setScalar(110),a}function Bs(){let e=new Mt(58,420,48,6);e.rotateX(-Math.PI/2);let t=e.attributes.position;for(let e=0;e<t.count;e++){let n=t.getX(e),r=t.getZ(e),i=Math.hypot(n,r),a=Math.sin(n*.03)*Math.cos(r*.025)*6+Math.sin(n*.011+r*.017)*14;t.setY(e,i<70?-.6:-.6+Math.max(0,a)*Math.min(1,(i-70)/80))}e.computeVertexNormals();let n=new z(e,new At({color:9407656,roughness:.95,flatShading:!0}));return n.receiveShadow=!0,n}var Vs=22,Hs=22,Us=14,Ws=7,Gs=4,Ks=18,qs=14,Js=12,Ys=5.5,Xs=14,Zs=10,Qs=4,$s=.4,ec=class extends Zo{constructor(e){super(e),this.moonGravity=null,this.zeroGZone={xMin:-11,xMax:Vs/2,zMin:-11,zMax:Hs/2},this.spawnPoint=new R(0,0,ua.space_station.base),this.dummyPositions=ua.space_station.spots,this.healthPackPositions=[[0,-20],[0,20],[0,0],[18,0],[-18,0],[0,-30]],this.walkableZones=[{xMin:-11,xMax:11,zMin:-11,zMax:11},{xMin:-3.5,xMax:3.5,zMin:10,zMax:29},{xMin:-3.5,xMax:3.5,zMin:-29,zMax:-10},{xMin:10,xMax:25,zMin:-6,zMax:6},{xMin:-25,xMax:-10,zMin:-6,zMax:6},{xMin:-7,xMax:7,zMin:28,zMax:39},{xMin:-7,xMax:7,zMin:-39,zMax:-28}],this.calloutZones=[{name:`Hub`,xMin:-11,xMax:11,zMin:-11,zMax:11},{name:`North Corridor`,xMin:-3.5,xMax:3.5,zMin:10,zMax:29},{name:`South Corridor`,xMin:-3.5,xMax:3.5,zMin:-29,zMax:-10},{name:`East Bay`,xMin:10,xMax:25,zMin:-6,zMax:6},{name:`West Bay`,xMin:-25,xMax:-10,zMin:-6,zMax:6},{name:`North Gate`,xMin:-7,xMax:7,zMin:28,zMax:39},{name:`South Gate`,xMin:-7,xMax:7,zMin:-39,zMax:-28}],this._build()}_solid(e,t,n,r,i,a,o,s={}){let c=t-i/2;if(o===`cover`)return this.cover(Wo(r,i,a,s.accent??H.amber,s.mark??`月`),e,c,n,r,i,a);if(this.collider(e,t,n,r,i,a),o===`floor`){let o=So(r,i,a,4);return o.translate(e,t,n),this._floors.push(o)}let l=o===`ceil`?ho():s.mat??mo(s.v??0),u=new z(So(r,i,a,o===`ceil`?2:s.tile??4,void 0,s.shift??0,o===`ceil`?0:c/4%1),l),d=new T;if(u.position.y=i/2,d.add(u),o===`wall`&&s.trim){let e=r>=a;for(let t of[-1,1]){let n=ts(e?r:a,s.trim,{alongX:e,width:.04,height:.05,intensity:1.5});n.position.set(e?0:t*(r/2+.02),.12,e?t*(a/2+.02):0),d.add(n)}}return this.place(d,e,c,n)}_windowWall(e,t,n,r,i,a,o,s=H.cyan,c=0){this.collider(e,n+i/2,t,o?r:$s,i,o?$s:r),this.place(Lo(r,i,$s,a,s,c),e,n,t,o?0:Math.PI/2)}_ceilingLamp(e,t,n,r,i,a=16767392){this.place(ts(i,a,{width:r,height:.04,intensity:.62}),e,t-.05,n);for(let a=0,o=Math.max(2,Math.round(i/.8));a<=o;a++){let s=new T;s.add(new z(new P(r+.1,.07,.05),uo(10122344))),this.place(s,e,t-.06,n-i/2+i*a/o)}}_build(){let e=Ns(this.scene,`space_station`),t=e.group.children.find(e=>e.userData.update);t&&this.onUpdate(e=>t.userData.update(e)),this._floors=[],this._buildHub(),this._buildCorridor(1),this._buildCorridor(-1),this._buildSideRoom(1),this._buildSideRoom(-1),this._buildSpawn(1,Ca.glowOrange),this._buildSpawn(-1,Ca.teamBlue),this._buildDecor(),this._buildLights(e.earthDir),this._buildFloor(),this.finish(),this.floor.reflect(this.decor,e.group)}_buildFloor(){this.floor=new os(this.scene,.1,vo(),{wet:0,shine:.5,lamps:[[0,9,0,2.6,16740276],[0,3.6,20,1.3,16756832],[0,3.6,-20,1.3,16756832],[18,5,0,1.6,16760960],[-18,5,0,1.6,16760960],[0,3.6,34,1.5,16742954],[0,3.6,-34,1.5,3116031],[11,8.5,0,2.4,3844351],[-11,8.5,0,2.4,8019199]]});let e=new z(dt(this._floors),this.floor.material);e.receiveShadow=!0,this.scene.add(e),this.floor.attach(e),this.onUpdate(e=>this.floor.update(e))}_buildHub(){let e=Hs/2;this._solid(0,0,0,Vs,.2,Hs,`floor`),this._solid(0,14.15,0,Vs,.3,Hs,`ceil`);for(let t of[1,-1]){let n=t*11.2,r=t>0?H.amber:H.cyan,i=15/2;this._solid(-7/2-i/2,Us/2,n,i,Us,$s,`wall`,{trim:r}),this._solid(7.25,Us/2,n,i,Us,$s,`wall`,{trim:r,v:1}),this._solid(0,9,n,Ws,10,$s,`wall`,{shift:.12}),this.place(Do(7.6,4.12,{r:.27,neon:r,text:t>0?`北`:`南`}),0,0,t*10.98,t>0?Math.PI:0);for(let[n,i]of[[6.4,1.1],[10.4,.8]])this.place(Ao(20,i,{neon:r}),0,n,t*e,t>0?Math.PI:0);for(let e of[-8.2,8.2])this.place(Eo(e<0?`月光`:`狐火`,e<0?H.magenta:H.violet,2.2,{flat:!0}),e,8.4,t*10.9,t>0?Math.PI:0)}for(let e of[1,-1]){let t=e*11.2,n=e>0?H.cyan:H.violet;for(let e of[-1,1])this._windowWall(t,e*8.5,0,5,Us,{w:3.2,h:9,y:2.5},!1,n);this._windowWall(t,0,Ys,Js,8.5,{w:10.4,h:6,y:1.2},!1,n,1),this.place(Do(12.5,5.55,{r:.24,neon:n,slim:!0,over:.06}),e*10.98,0,0,Math.PI/2)}for(let e of[-1,1])for(let t of[-1,1]){this.collider(e*10.5,Us/2,t*10.5,.9,Us,.9);let n=new T,r=new z(new p(.42,.45,Us,14),fo(H.vermilion));r.position.y=Us/2,n.add(r);for(let e=.8;e<Us;e+=3.1){let r=new z(new x(.44,.03,5,18),Ea(t>0?H.amber:H.cyan,1.5));r.rotation.x=Math.PI/2,r.position.y=e,n.add(r)}this.place(n,e*10.5,0,t*10.5)}this.collider(0,.9,0,5,1.8,5),this.place(Wo(5,1.8,5,H.magenta,`桜`),0,0,0),this.place(ns(1.6,H.magenta,.07,1.3),0,1.84,0);let t=new T,n=new z(So(4.7,.03,4.7,2.35),go());t.add(n),this.place(t,0,1.805,0);let r=new T;r.userData.dynamic=!0;let i=ns(6,H.magenta,.1,1.3),a=ns(4.2,H.cyan,.07,1.3);a.rotation.x=.25,r.add(i,a),this.place(r,0,12.4,0);let o=Ro(7.2);o.position.y=1.9;let s=new z(new p(.5,1.5,10.4,20,1,!0),new L({color:16736174,transparent:!0,opacity:.05,depthWrite:!1,blending:2,side:2}));s.position.set(0,7,0),this.scene.add(this._merge(o),s),this.onUpdate(e=>{i.rotation.y+=e*.35,a.rotation.y-=e*.6}),[[-6,8],[6,8],[-6,-8],[6,-8]].forEach(([e,t],n)=>this._solid(e,.65,t,2,1.3,2,`cover`,{mark:[`月`,`狐`,`酒`,`米`][n],accent:t>0?H.amber:H.cyan}));for(let[e,t]of[[8,-4],[8,4],[-8,-4],[-8,4]])this._solid(e,.65,t,1.5,1.3,2,`cover`,{accent:H.violet,mark:`星`});for(let[e,t]of[[7,8],[-7,8],[7,-8],[-7,-8]]){this.collider(e,6.9,t,2.8,.2,2.8);let n=new T,r=new z(So(2.8,.2,2.8,2),uo(14200992));n.add(r);for(let e of[-1,1])for(let t of[!0,!1]){let r=ts(2.84,H.magenta,{alongX:t,width:.05,height:.05,intensity:1.5});r.position.set(t?0:e*1.4,-.03,t?e*1.4:0),n.add(r)}for(let e of[-1,1])for(let t of[-1,1]){let r=Po(.4,{text:`月`});r.position.set(e*1.2,-.08,t*1.2),n.add(r)}this.place(n,e,6.9,t)}for(let e of[-1,1])this.place(Fo([-10.4,12.2,e*10.4],[10.4,12.2,e*3],8,{size:.55,sag:.9})),this.place(Fo([e*10.4,12.6,-10.4],[e*4,12.6,10.4],7,{size:.5,sag:.7}))}_merge(e){e.updateMatrixWorld(!0);let t=new Map,n=new T;e.traverse(e=>{if(e.isMesh){let n=(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrixWorld);t.set(e.material,[...t.get(e.material)??[],n])}});for(let[e,r]of t){let t=new z(dt(r),e);t.renderOrder=2,n.add(t)}return n}_buildCorridor(e){let t=e*Hs/2,n=(t+(t+e*Ks))/2,r=e>0?H.amber:H.cyan;this._solid(0,0,n,Ws,.2,Ks,`floor`),this._solid(0,4.15,n,Ws,.3,Ks,`ceil`);for(let n of[-1,1])for(let i=0;i<3;i++){let a=t+e*(3+i*6);this._windowWall(n*3.7,a,0,6,Gs,{w:2.4,h:1.2,y:1.5},!1,r,i%2)}for(let n=0;n<12;n++){let i=[0,1.5,4.5][n%3]+Math.floor(n/3)*6;if(i>17.8)continue;let a=new T,o=fo(H.vermilion);for(let e of[-1,1]){let t=new z(So(.12,Gs,.26,2),o);t.position.set(e*3.44,Gs/2,0),a.add(t);let n=ts(.28,r,{width:.13,height:.04,intensity:1.5});n.position.set(e*3.44,.45,0),a.add(n)}let s=new z(So(Ws,.22,.28,2),o);s.position.y=3.7199999999999998,a.add(s),this.place(a,0,0,t+e*(i+.2))}for(let n of[3,9,15]){this._ceilingLamp(0,Gs,t+e*n,1.5,2.4);for(let r of[-1,1])this.place(Po(.34,{text:`灯`,turn:n}),r*2.9,3.9,t+e*n)}for(let e of[-1,1])this.place(ts(Ks,r,{width:.05,intensity:1.4}),e*3.35,.1,n);this._solid(-1.8*e,.6,t+e*5,1.5,1.2,.8,`cover`,{accent:r}),this._solid(1.8*e,.6,t+e*11,1.5,1.2,.8,`cover`,{accent:H.magenta,mark:`狐`}),this._solid(-1.8*e,.6,t+e*15,1.5,1.2,.8,`cover`,{accent:H.jade,mark:`茶`})}_buildSideRoom(e){let t=e*Vs/2,n=t+e*qs,r=(t+n)/2,i=e>0?H.cyan:H.violet;this._solid(r,0,0,qs,.2,Js,`floor`),this._solid(r,5.65,0,qs,.3,Js,`ceil`),this._solid(r,Ys/2,6.2,qs,Ys,$s,`wall`,{trim:i}),this._solid(r,Ys/2,-6.2,qs,Ys,$s,`wall`,{trim:i,v:1}),this._windowWall(n+e*$s/2,0,0,Js,Ys,{w:9.6,h:3.6,y:.9},!1,H.amber);let a=7/2;for(let n of[-1,1]){let r=n*4.25;this._solid(t+e*.3,.5,r,.3,1,a,`wall`,{mat:fo(H.vermilion),tile:2}),this.place(ts(a,H.amber,{width:.31,height:.03,intensity:1.1}),t+e*.3,1,r)}let o=new T,s=new z(So(8,.02,8,2),go());o.add(s);for(let e of[-1,1])for(let t of[!0,!1]){let n=new z(new P(t?8.24:.12,.03,t?.12:8.24),uo(8016456));n.position.set(t?0:e*4.06,0,t?e*4.06:0),o.add(n)}this.place(o,t+e*5.4,.11,0),this._solid(t+e*5,.65,-3.5*e,2,1.3,1.5,`cover`,{mark:`茶`}),this._solid(t+e*9,.65,3.5*e,2,1.3,1.5,`cover`,{accent:i,mark:`星`}),this._solid(t+e*10,.65,0,2,1.3,2,`cover`,{accent:H.jade,mark:`月`}),this.collider(t+e*11.5,2.85,0,4,.3,10);let c=new T,l=new z(So(4,.3,10,2),uo(14200992));c.add(l);let u=ts(10,H.magenta,{width:.04,height:.06,intensity:1.5});u.position.set(-e*2.01,-.03,0),c.add(u),this.place(c,t+e*11.5,2.85,0);for(let e of[-1,1]){for(let[t,n,i]of[[-3.4,`宇宙`,H.cyan],[0,e>0?`月狐`:`無重力`,H.magenta],[3.4,`地球`,H.jade]])this.place(Eo(n,i,2.1,{flat:!0,bright:.8}),r+t,2.5,e*5.92,e>0?Math.PI:0);this._ceilingLamp(r,Ys,e*2.8,5,1.6);for(let t of[-5.6,-1.9,1.9,5.6])this.place(Po(.42,{text:`茶`,turn:t}),r+t,5.45,e*4.9)}}_buildSpawn(e,t){let n=e*29,r=n+e*Zs/2;this._solid(0,0,r,Xs,.2,Zs,`floor`),this._solid(0,4.15,r,Xs,.3,Zs,`ceil`),this._solid(0,Qs/2,r+e*Zs/2,Xs,Qs,$s,`wall`,{trim:t}),this._solid(-7.2,Qs/2,r,$s,Qs,Zs,`wall`,{trim:t,v:1}),this._solid(7.2,Qs/2,r,$s,Qs,Zs,`wall`,{trim:t,v:1});for(let r of[-1,1])this._solid(r*5.25,Qs/2,n,3.5,Qs,$s,`wall`,{trim:t}),this.place(Eo(r<0?`出撃`:`月狐`,t,1.7,{flat:!0}),r*5.25,2.3,n+e*.3,e>0?0:Math.PI);for(let e of[-1,1])this.place(ts(13,t,{alongX:!0,width:.08,height:.03}),0,.1,r+e*9/2),this.place(ts(9,t,{width:.08,height:.03}),e*13/2,.1,r);let i=new T;for(let[e,n]of[[1.5,1.6],[1.05,1.1]]){let r=new z(new Mt(e,n,40),Ea(t,1.5));r.rotation.x=-Math.PI/2,i.add(r)}this.place(i,0,.13,r),this._ceilingLamp(0,Qs,r,3,3.2);for(let t of[-1,1])for(let n of[-3,0,3])this.place(Po(.4,{text:`月`,color:e>0?16738858:3836671}),t*5.6,3.98,r+n);this._solid(-3.5,.65,r-e*2,1.5,1.3,.8,`cover`,{accent:t}),this._solid(3.5,.65,r-e*2,1.5,1.3,.8,`cover`,{accent:t,mark:`狐`})}_buildDecor(){[[`電脳`,H.cyan],[`月光`,H.magenta],[`祭`,H.amber],[`宇宙`,H.violet]].forEach(([e,t],n)=>{let r=n<2?1:-1,i=n%2?1:-1;this.place(Eo(e,t,.85*[...e].length,{flat:!0,bright:.85}),i*(Ws/2-.08),2.2,r*(Hs/2+(n%2?11.45:5.45)),-i*Math.PI/2)});for(let e of[1,-1])for(let t=0;t<6;t++){let n=new T;for(let t of[-1,1]){let r=new z(new P(.06,.02,.42),Ea(H.jade,1.2));r.position.x=t*.13,r.rotation.y=t*.75*e,n.add(r)}this.place(n,0,.115,e*(28-t*2.8))}this.effect(gs({min:[-10.8,.3,-10.8],max:[10.8,13.4,10.8],count:360,colors:[16754895,16744376,16765926],size:.06,fall:.1,petal:!0,light:.8})),this._space()}_space(){for(let e of[-1,1])this.place(Do(17,13,{r:.8,neon:e>0?H.magenta:H.cyan}),e*52,-7,0,Math.PI/2);let e=11,t=()=>(e=e*16807%2147483647)/2147483647,n=new T;for(let e=0;e<(Va.light?24:60);e++){let r=Po(.5+t()*.7,{color:[16738858,16752704,16730746][e%3],turn:t()*6}),i=e%2?1:-1;e%3==0?r.position.set(i*(6+t()*5),-3+t()*8,(t()<.5?-1:1)*(14+t()*12)):r.position.set(i*(31+t()*20),-6+t()*18,(t()-.5)*44),n.add(r)}let r=this._merge(n);this.scene.add(r);let i=0;this.onUpdate(e=>{i+=e,r.position.y=Math.sin(i*.25)*.6})}_buildLights(e){let t=new w;this.scene.add(t);let n=this.keyLight(16777215,1,e.clone().setY(.35).normalize(),45);this.hour=new Ss((e,r)=>{Va.glow=.45,Ts(t.color,15920383,11839728,e,r*.4),Ts(t.groundColor,11569784,6964306,e),t.intensity=Es(2.6,1.45,e),Ts(n.color,16771528,8372479,e,r),n.intensity=Es(1.6,.5,e)}),this.onUpdate(()=>this.hour.update());let r=16764826;this.pointLight(r,60,28,0,11.5,0),this.pointLight(16736174,26,14,0,5,0),this.pointLight(r,26,18,0,3.3,20),this.pointLight(r,26,18,0,3.3,-20),this.pointLight(r,34,18,18,4.7,0),this.pointLight(r,34,18,-18,4.7,0),this.pointLight(16752742,26,14,0,3.3,34),this.pointLight(8369407,26,14,0,3.3,-34)}},tc=.4,nc=class extends Zo{constructor(e){super(e),this.moonGravity=16,this.zeroGZone={xMin:-5,xMax:5,zMin:-5,zMax:5},this.walkableZones=[{xMin:-24,xMax:-7,zMin:-38,zMax:38},{xMin:7,xMax:24,zMin:-38,zMax:38},{xMin:-24,xMax:24,zMin:-13,zMax:13},{xMin:-14,xMax:14,zMin:-44,zMax:-36},{xMin:-14,xMax:14,zMin:36,zMax:44},{xMin:-9,xMax:9,zMin:-38,zMax:38}],this.spawnPoint=new R(0,0,ua.moon_city.base),this.calloutZones=[{name:`Market Square`,xMin:-7,xMax:7,zMin:-13,zMax:13},{name:`East Arcade`,xMin:7,xMax:24,zMin:-38,zMax:38},{name:`West Alley`,xMin:-24,xMax:-7,zMin:-38,zMax:38},{name:`North Gate`,xMin:-14,xMax:14,zMin:36,zMax:44},{name:`South Gate`,xMin:-14,xMax:14,zMin:-44,zMax:-36},{name:`Sky Bridge`,xMin:-2,xMax:2,zMin:-12,zMax:12},{name:`North Roof`,xMin:-9,xMax:9,zMin:12,zMax:30},{name:`South Roof`,xMin:-9,xMax:9,zMin:-30,zMax:-12}],this.dummyPositions=ua.moon_city.spots,this.healthPackPositions=[[-4,-37],[4,-37],[-16,-8],[-16,8],[16,-8],[16,8],[0,0],[-15,-24],[15,24]],this._build()}_build(){let e=Ns(this.scene,`moon_city`);for(let t of e.group.children)t.userData.update&&this.onUpdate(t.userData.update);this.scene.fog=new _e(12900586,.006),this._ground(),this._perimeter(),this._skyline(),this._building(0,21,16,18,5,`月面酒場`,H.magenta,1),this._building(0,-21,16,18,5,`電脳横丁`,H.cyan,2),this._stairs(-9.5,12,1,H.magenta),this._stairs(9.5,12,1,H.cyan),this._stairs(-9.5,-12,-1,H.magenta),this._stairs(9.5,-12,-1,H.cyan),this._bridge(),this._shopRow(-8,[-10,0,12,20],[[`月市場`,`LUNA-MART`,H.magenta],[`ラーメン`,`CRATER NOODLES`,H.amber],[`無重力酒`,`ZERO-G BREW`,H.jade],[`茶屋`,`TEA HOUSE`,H.amber]]),this._shopRow(8,[10,0,-12,-20],[[`電脳`,`ORBIT TECH`,H.cyan],[`狐屋`,`FOXBOX GEAR`,H.violet],[`武具`,`SUNSHOT ARMS`,H.amber],[`寿司`,`STAR SUSHI`,H.magenta]]),this._cover(),this._streetDressing(),this._shrine(),this._dome(),this._traffic(),this._lights(),this._weather(),this.finish(),this.floor.reflect(this.decor,e.group),this.hour=new Ss((t,n)=>this._setHour(e,t,n)),this.onUpdate(()=>this.hour.update())}_ground(){this.collider(0,-.4/2,0,48,tc,88),this.floor=new os(this.scene,0,_o(),{wet:1,shine:.3,lamps:[[0,26,-60,16,4157336],[0,26,60,16,4157336],[-23,6.5,-22,2.4,16723858],[-23,6.5,22,2.4,16723858],[23,6.5,-22,2.4,2348543],[23,6.5,22,2.4,2348543],[-8.4,3,-10,1.8,16734874],[-8.4,3,0,1.8,16751178],[-8.4,3,12,1.8,3666096],[8.4,3,10,1.8,2348543],[8.4,3,0,1.8,10116351],[8.4,3,-12,1.8,16751178],[0,4.6,-36,2,3116031],[0,4.6,36,2,16742954]]}),this._glints=this.floor.uniforms.uLampColor.value.map(e=>e.clone());let e=new z(So(48,tc,88,4),this.floor.material);e.position.y=-.4/2,e.receiveShadow=!0,this.scene.add(e),this.floor.attach(e),this.onUpdate(e=>this.floor.update(e));for(let e of[-1,1])this._box(3.5,.03,88,po(9079964),e*22.25,.015,0,3),this.place(ts(88,H.violet,{width:.05,height:.04,intensity:1.4}),e*20.46,0,0);this.place(ts(88,H.magenta,{width:.06,height:.02}),-7.5,0,0),this.place(ts(88,H.cyan,{width:.06,height:.02}),7.5,0,0);for(let e of[-12,12])for(let t=-34;t<=34;t+=4)this.place(ts(.7,16767400,{width:.05,height:.02,intensity:1.1}),e,0,t);for(let[e,t,n]of[[4.92,H.jade,1.8],[4.6,H.vermilion,1.1]]){let r=new T,i=new z(new Mt(e-.06,e,48),Ea(t,n));i.rotation.x=-Math.PI/2,i.position.y=.025,r.add(i),this.place(r,0,0,0)}for(let e of[-7,7])for(let t of[-36,36])this.collider(e,2.35,t,.7,4.7,.9);for(let[e,t,n]of[[-1,3116031,`南門`],[1,16742943,`北門`]]){this.place(Do(14,4.3,{r:.34,neon:t,text:n}),0,0,e*36);for(let n of[-1,1])this.place(ts(14,t,{alongX:!0,width:.09,height:.03}),0,0,e*40+n*4),this.place(ts(8,t,{width:.09,height:.03}),n*7,0,e*40);let r=new T;for(let[e,n]of[[1.5,1.62],[1,1.05]]){let i=new z(new Mt(e,n,40),Ea(t,1.6));i.rotation.x=-Math.PI/2,i.position.y=.03,r.add(i)}this.place(r,0,0,e*40)}}_box(e,t,n,r,i,a,o,s=2){let c=new T,l=new z(So(e,t,n,s),r);return c.add(l),this.place(c,i,a,o)}_perimeter(){this.collider(-24,5,0,tc,10,88),this.collider(24,5,0,tc,10,88),this.collider(0,5,44,48,10,tc),this.collider(0,5,-44,48,10,tc),this._box(tc,10,88,so(0),-24,5,0,10),this._box(tc,10,88,so(1),24,5,0,10),this._box(48,10,tc,so(2),0,5,44,10),this._box(48,10,tc,so(2),0,5,-44,10);for(let[e,t,n,r]of[[-23.8,0,Math.PI/2,87],[23.8,0,-Math.PI/2,87],[0,43.8,Math.PI,47],[0,-43.8,0,47]])this.place(Ao(r,1,{neon:e<0?H.magenta:e>0?H.cyan:H.amber}),e,3.45,t,n),this.place(Ao(r,.5,{brackets:!1}),e,6.8,t,n),this.place(Ao(r,1.25,{rise:.8}),e,9.75,t,n);let e=[16738858,16752704,16730682];for(let t of[-1,1]){for(let e=-42.5;e<=42.5;e+=5)this._box(.16,3.4,.2,uo(12624024),t*23.75,1.7,e);for(let n=-40,r=0;n<=40;n+=5,r++){let i=Po(.42,{color:e[r%3],text:[`酒`,`茶`,`月`,`宿`][r%4],turn:r});this.place(i,t*23.05,3.35,n)}[[`居酒屋`,H.amber],[`電脳`,H.cyan],[`狐`,H.magenta],[`月光`,H.violet],[`温泉`,H.jade],[`薬`,H.jade],[`祭`,H.magenta]].forEach(([e,n],r)=>{let i=1.05*e.length+.4,a=-37+r*12+(t>0?4:0);Math.abs(Math.abs(a)-22)>5&&this.place(Eo(e,n,i),t*22.95,5+i/2,a,Math.PI/2)});for(let e of[-22,22])this.place(this._poster(t<0?H.magenta:H.cyan,e>0),t*23.55,6.6,e,-t*Math.PI/2)}}_poster(e,t){let n=document.createElement(`canvas`);n.width=1024,n.height=512;let r=n.getContext(`2d`),i=`#`+e.toString(16).padStart(6,`0`),a=r.createLinearGradient(0,0,0,512);a.addColorStop(0,`#0a0620`),a.addColorStop(.55,`#4a1050`),a.addColorStop(1,i),r.fillStyle=a,r.fillRect(0,0,1024,512);let o=r.createRadialGradient(640,200,20,640,200,170);o.addColorStop(0,`#fff3dc`),o.addColorStop(.9,`#ffb48a`),o.addColorStop(1,`rgba(255,150,110,0)`),r.fillStyle=o,r.beginPath(),r.arc(640,200,172,0,7),r.fill();for(let e=0;e<4;e++){r.fillStyle=[`#5a1a5c`,`#3c1048`,`#260a34`,`#12051c`][e],r.beginPath(),r.moveTo(0,512);for(let t=0;t<=1024;t+=16)r.lineTo(t,300+e*48-Math.abs(Math.sin(t*(.0042+e*.0017)+e*2.1))*(120-e*20)-Math.sin(t*.05+e)*5);r.lineTo(1024,512),r.fill()}if(t){r.fillStyle=`#0b0212`,r.beginPath(),r.moveTo(560,512),r.quadraticCurveTo(570,380,612,330),r.lineTo(596,246),r.lineTo(640,288),r.lineTo(676,288),r.lineTo(716,246),r.lineTo(706,330),r.quadraticCurveTo(748,400,752,512),r.fill(),r.beginPath(),r.moveTo(740,512),r.bezierCurveTo(900,500,900,330,830,300),r.bezierCurveTo(850,390,800,440,730,450),r.fill(),r.fillStyle=i;for(let e of[-1,1])r.beginPath(),r.ellipse(658+e*24,326,11,4,e*.45,0,7),r.fill()}r.shadowColor=i,r.shadowBlur=24,r.fillStyle=`#fff`,r.textBaseline=`middle`,r.font=`900 108px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif`,[...t?`月狐`:`月都`].forEach((e,t)=>r.fillText(e,60,110+t*122)),r.font=`800 40px Orbitron,sans-serif`,r.fillText(t?`MOON RANGERS`:`MOON CITY`,60,440),r.shadowBlur=0,r.fillStyle=`rgba(0,0,10,0.16)`;for(let e=0;e<512;e+=6)r.fillRect(0,e,1024,2);let s=new Ke(n);s.colorSpace=rt,s.anisotropy=4;let c=new T,l=new z(new P(8.6,4.5,.2),Ta(H.ink,{rough:.4,metal:.4})),u=new z(new ie(8.3,4.15),new At({color:0,emissive:16777215,emissiveMap:s,emissiveIntensity:.95,roughness:.3}));return u.position.z=.11,c.add(l,u),c}_skyline(){let e=3,t=()=>(e=e*16807%2147483647)/2147483647,n=[H.magenta,H.cyan,H.violet,H.amber,H.jade],r=[`月`,`電脳`,``,`狐`,``,`未来`,``,`東`],i=0;for(let e=0;e<Math.PI*2;e+=.16){let a=34+t()*18,o=Math.cos(e)*a,s=Math.sin(e)*a*1.2,c=4.5+t()*4,l=4.5+t()*4,u=Math.hypot(o,s)+Math.max(c,l)*.75;if(Math.abs(o)-c/2<26&&Math.abs(s)-l/2<46||u>57)continue;let d=Math.sqrt(3249-u*u)-4,f=Math.min(d,15+t()*24);if(f<12)continue;let p=n[i%n.length];this.place(i%3==0&&f<30?Ko(c,f*.85,l,Math.max(3,Math.min(5,Math.round(f/5))),p,i%3):qo(c,f,l,p,i%3,r[i%r.length]),o,0,s,0),i++}}_building(e,t,n,r,i,a,o,s){this.collider(e,i/2,t,n,i,r);let c=new T,l=new z(So(n,i,r,7.5,7.5,s*.25),so(s));l.position.y=i/2,c.add(l);let u=new z(So(n+.3,.3,r+.3,2),uo(10521222));u.position.y=i-.13,c.add(u);let d=new z(new Ot(2.6,40),this._crest());d.rotation.x=-Math.PI/2,d.position.y=i+.03,c.add(d);for(let e of[-1,1])for(let[t,a]of[[n-1.6,!0],[r-1.6,!1]]){let s=ts(t,o,{alongX:a,width:.05,height:.02,intensity:1.2});s.position.set(a?0:e*(n/2-.8),i+.02,a?e*(r/2-.8):0),c.add(s);let l=new z(So(a?n:.5,.03,a?.5:r,2),uo(10115656));l.position.set(a?0:e*(n/2-.35),i+.025,a?e*(r/2-.35):0),c.add(l)}for(let[e,t,i,a]of[[0,r/2,0,n],[0,-r/2,Math.PI,n],[n/2,0,Math.PI/2,r],[-n/2,0,-Math.PI/2,r]])for(let[n,r]of[[2.5,.6],[4.35,.75]]){let s=Ao(a,r,{neon:n>3?o:null,brackets:n<3});s.position.set(e,n,t),s.rotation.y=i,c.add(s)}for(let e of[-1,1]){let t=Eo(a,o,1.25,{down:!1,flat:!0});t.position.set(0,3.62,e*(r/2+.36)),t.rotation.y=e>0?0:Math.PI,c.add(t);for(let t=-2;t<=2;t++)if(t){let n=Po(.38,{text:`酒`,color:16734762,turn:t});n.position.set(t*2.9,2.55,e*(r/2+.5)),c.add(n)}}for(let e of[-1,1])for(let t of[-1,0,1]){let a=new z(new p(.035,.05,2.9,6),Ta(3810849));a.position.set(e*(n/2-.05),i+1.45,t*(r/2-1.5)),c.add(a)}this.place(c,e,0,t)}_crest(){if(this._crestMat)return this._crestMat;let e=document.createElement(`canvas`);e.width=e.height=512;let t=e.getContext(`2d`);t.translate(256,256),t.fillStyle=`#5a1712`,t.beginPath(),t.arc(0,0,256,0,7),t.fill(),t.strokeStyle=`#d9a441`,t.lineWidth=12,t.beginPath(),t.arc(0,0,236,0,7),t.stroke(),t.lineWidth=4,t.beginPath(),t.arc(0,0,214,0,7),t.stroke(),t.fillStyle=`#d9a441`,t.beginPath(),[[0,150],[-46,88],[-118,20],[-130,-150],[-56,-78],[0,-64],[56,-78],[130,-150],[118,20],[46,88]].forEach(([e,n])=>t.lineTo(e,n)),t.fill(),t.fillStyle=`#5a1712`;for(let e of[-1,1])t.beginPath(),t.ellipse(e*52,6,28,9,e*.5,0,7),t.fill(),t.beginPath(),t.moveTo(e*112,-112),t.lineTo(e*72,-66),t.lineTo(e*108,-40),t.fill();t.globalCompositeOperation=`destination-out`;let n=9,r=()=>(n=n*16807%2147483647)/2147483647;for(let e=0;e<900;e++)t.globalAlpha=r()*.7,t.fillRect((r()-.5)*512,(r()-.5)*512,1+r()*3,4+r()*34);let i=new Ke(e);return i.colorSpace=rt,i.anisotropy=4,this._crestMat=new At({map:i,transparent:!0,roughness:.55,polygonOffset:!0,polygonOffsetFactor:-2}),this._crestMat}_shopRow(e,t,n){let r=e<0;t.forEach((t,i)=>{let a=2.5+i%2*1,o=5+i%3*2,s=e+(r?1:-1)*tc/2;this.collider(s,a/2,t,tc,a,o);let[c,l,u]=n[i],d=new T,f=new z(So(tc,a,o,10,a*3,i*.25),so(i%3));f.position.y=a/2,d.add(f);for(let e of[-1,1]){let t=Ao(o+.3,.7,{rise:.34,neon:e>0?u:null,brackets:!1});t.position.set(e*tc/2,a-.2,0),t.rotation.y=e*Math.PI/2,d.add(t)}let p=new z(So(.5,.16,o+.3,1.6),lo());p.position.y=a+.16,d.add(p);for(let e=0,t=Math.round(o/1.6);e<t;e++){let n=-o/2+o*(e+.5)/t,r=Po(.27,{text:c[0],color:[16738858,16730682][e%2],turn:e});r.position.set(.72,a-.26,n),d.add(r);let s=new z(new P(.02,.5,.62),Ta([2764666,8003370][i%2],{rough:.95}));s.position.set(.25,a-.55,n),d.add(s)}let m=Eo(c,u,1.15,{down:!1,flat:!0,sub:l}),h=Eo(c,u,1.15,{down:!1,flat:!0,sub:l});m.position.set(.1,a+.86,0),m.rotation.y=Math.PI/2,h.position.set(-.1,a+.86,0),h.rotation.y=-Math.PI/2,d.add(m,h),this.place(d,s,0,t,r?Math.PI:0)})}_cover(){[[-17,-30,3,1.5],[-11,-18,1.5,3],[-18,-6,1.5,3],[-12,15,3,1.5],[-17,28,1.5,3],[17,30,3,1.5],[11,18,1.5,3],[18,6,1.5,3],[12,-15,3,1.5],[17,-28,1.5,3],[-3,0,1.5,1.5],[3,0,1.5,1.5],[0,-8,3,1],[0,8,3,1],[-7.5,11,1.5,1.5],[7.5,11,1.5,1.5],[-7.5,-11,1.5,1.5],[7.5,-11,1.5,1.5],[-15,2,1.5,3],[15,-2,1.5,3]].forEach(([e,t,n,r],i)=>{let a=Math.max(n,r)>=3&&i%2==0,o=e<0?H.magenta:H.cyan;this.cover(a?Go(n,1,r,o):Wo(n,1,r,i%2?H.amber:o,[`月`,`狐`,`酒`,`米`][i%4]),e,0,t,n,1,r,a)})}_stairs(e,t,n,r){for(let i=1;i<=4;i++){let a=t+n*i;this.collider(e,i/2,a,2,i,1),this._box(2,i,1,po(),e,i/2,a),this._box(2.06,.08,1.04,uo(12624024),e,i-.035,a),this.place(ts(2.04,r,{alongX:!0,width:.03,height:.035}),e,i-.12,a-n*.51)}}_bridge(){this.collider(0,5.1,0,3,.2,24),this._box(3,.2,24,uo(13672592),0,5.1,0);for(let e of[-1.5,1.5])this._box(.12,.34,24,fo(H.vermilion),e,5.02,0);this.place(Yo(24,.9,H.magenta),-1.3,5.2,0,Math.PI/2),this.place(Yo(24,.9,H.cyan),1.3,5.2,0,Math.PI/2);for(let e of[-8,0,8])if(this.collider(0,2.5,e,.5,5,.5),this._box(.44,5,.44,fo(H.vermilion),0,2.5,e),this._box(.52,.4,.52,Ta(H.ink,{rough:.38,metal:.35}),0,.2,e),this._box(2.8,.22,.34,fo(H.vermilion),0,4.75,e),e)for(let t of[-1.15,1.15])this.place(Po(.5,{text:`祭`,color:16732720}),t,4.66,e);for(let[e,t,n,r,i]of[[-.7,-5.5,1.3,H.magenta,`狐`],[.7,5.5,1.3,H.cyan,`月`],[0,0,1.4,H.amber,`酒`]])this.collider(e,5.85,t,n,.8,1),this.place(Wo(n,.8,1,r,i),e,5.2,t)}_streetDressing(){for(let e=-36,t=0;e<=36;e+=12,t++)for(let n of[-1,1])this.collider(n*20,2.15,e,.2,4.3,.2),t%2==+(n>0)?this.place(Io(n<0?H.magenta:H.cyan),n*20,0,e,n<0?0:Math.PI):this.place(Uo(4.9,{seed:t+3+n,color:n<0?15218202:16736143}),n*20,0,e,n<0?2.6:.4);for(let e of[-10,10])this.collider(e,2.15,0,.2,4.3,.2),this.place(Io(H.violet),e,0,0,e<0?Math.PI:0);for(let e of[21,-21])for(let t of[-9,9])this.place(Yo(16,.8,H.amber),0,5,e+t);for(let e of[-1,1])for(let t of[-21,21])for(let n of[-7.5,0,7.5])this.place(Fo([e*7.95,7.85,t+n],[e*23.6,8.3,t+n+(n?0:2)],6,{sag:.8}),0,0,0)}_shrine(){this.collider(0,.95,0,1.6,1.9,1.6);for(let[e,t,n]of[[1.6,.36,.18],[1.36,1.3,1],[1.56,.25,1.77]])this._box(e,t,e,po(),0,n,0);for(let e of[-1,1]){this.place(Jo(e>0?H.amber:H.cyan),0,1.89,e*.42,e>0?0:Math.PI);let t=Eo(`月狐`,H.jade,.95,{flat:!0});this.place(t,0,1,e*.7,e>0?0:Math.PI)}}_weather(){let e={min:[-23,.05,-43],max:[23,9,43],count:300};this._leaves=[this.effect(gs(e)),this.effect(gs({...e,colors:[16762076,16752582,16770030],size:.06,petal:!0}))],this._rain=this.effect(ms({dry:[1.5,12,5.2]}))}_dome(){let e=Da(7317759,.06).clone();e.side=1;let t=new z(new C(60,24,12,0,Math.PI*2,0,Math.PI/2),e);t.renderOrder=2,this.scene.add(t);let n=new Qe(new S(new C(59.9,12,6,0,Math.PI*2,0,Math.PI/2)),new bt({color:16777215,transparent:!0,opacity:.3}));this.scene.add(n),this.place(ns(59.6,Ca.glowBlue,.35),0,.2,0)}_traffic(){[{x:-14,y:11.5,speed:9,color:Ca.neonPink},{x:-18,y:13.5,speed:-7,color:Ca.neonYellow},{x:14,y:12,speed:-10,color:Ca.glowBlue},{x:18,y:14,speed:8,color:Ca.neonMint}].forEach((e,t)=>{let n=rs(e.color),r=-40+t*21;this.place(n,e.x,e.y,r,e.speed>0?-Math.PI/2:Math.PI/2),je(`environment`,`hover_car`,n);let i=r,a=t*2.3;this.onUpdate(t=>{a+=t,i+=e.speed*t,i>48&&(i=-48),i<-48&&(i=48),n.position.z=i,n.position.y=e.y+Math.sin(a*1.7)*.25})})}_lights(){this._ambient=new w,this.scene.add(this._ambient),this._sun=this.keyLight(16777215,1,new R(0,1,0),55),this._lamps=[[16742970,14,20,0,3.4,10.5],[16732058,14,20,0,3.4,-10.5],[3116031,10,20,0,4.2,-39],[16742954,10,20,0,4.2,39],[16747082,16,20,-15,4.5,0],[3520767,16,20,15,4.5,0],[16732047,20,24,-16,5.5,-22],[16747066,20,24,-16,5.5,22],[3844351,20,24,16,5.5,22],[16751184,20,24,16,5.5,-22]].map(e=>{let t=this.pointLight(...e);return t.userData.full=e[1],t}),this._outdoors=[po(),po(9079964),lo(),uo(10521222),uo(12624024),uo(13672592),this.floor.material],this._outdoors.forEach(e=>{e.userData.base??=e.color.clone()})}_setHour(e,t,n){let r=1-t;e.setNight(t),Va.glow=Es(.3,1,t);let i=t<.5,a=i?e.sunDir:new R(-.35,.78,-.52).normalize();this._sun.position.copy(a).multiplyScalar(80),this._sun.color.set(i?16769720:12176639),i&&Ts(this._sun.color,16769720,16769720,0,n,16738858),this._sun.intensity=i?7*(1-t*2):2.1*(t*2-1),Ts(this._ambient.color,13624575,10984688,t,n*.5),Ts(this._ambient.groundColor,11572356,5910608,t),this._ambient.intensity=Es(2.6,1.55,t),Ts(this.scene.fog.color,12900586,2363450,t,n*.8),this.scene.fog.density=Es(.006,.0125,t);for(let e of this._lamps)e.intensity=e.userData.full*Es(.12,1,t);for(let e of this._outdoors)e.color.copy(e.userData.base).multiplyScalar(Es(1.55,1,t));for(let e of[0,1,2]){let n=so(e),r=co(e);n.emissiveIntensity=Es(.3,1.1,t),n.color.setScalar(Es(1.5,1,t)),r.emissiveIntensity=Es(.12,.9,t),r.color.setScalar(Es(1.2,.4,t))}this._crestMat.color.setScalar(Es(.42,.9,t));let o=Math.max(0,(t-.6)/.4);this._rain.visible=o>0,this._rain.material.uniforms.uLight.value=o;for(let e of this._leaves)e.material.uniforms.uLight.value=Es(1.5,.75,t);let s=this.floor.uniforms;s.uRain.value=o,s.uShine.value=Es(.3,.42,t),s.uLampColor.value.forEach((e,n)=>e.copy(this._glints[n]).multiplyScalar(n<2?r:Es(.35,1,t)))}},rc={active:null,scale(e,t,n){let r=this.active;if(!r||(e*=r.pen??1,!r.falloff||!Number.isFinite(t)||!Number.isFinite(n)))return e;let i=Math.hypot(t-r.x,n-r.z);for(let[t,n]of r.falloff)if(i<=t)return e*n;return e*r.falloff[r.falloff.length-1][1]}},ic={healer:[`StarGun`,`LifelineCarbine`,`NebulaBeam`],tank:[`MoonShotgun`,`MeteorMinigun`,`VoidCannon`]},ac=[`RangerRifle`,`MoonRifle`,`EclipseRifle`,`RangerRifle`],oc=e=>{let t=ic[e]??ac;return t[Math.floor(Math.random()*t.length)]},sc={easy:{name:`Easy`,hit:.55,damage:.75,interval:1.4,reaction:2.2,burst:2,speed:.88},medium:{name:`Medium`,hit:1,damage:1,interval:1,reaction:1,burst:3,speed:1},hard:{name:`Hard`,hit:1.35,damage:1.2,interval:.7,reaction:.5,burst:4,speed:1.12}},lc=e=>{let t=Object.keys(sc);return t[(t.indexOf(e)+1)%t.length]},uc=`modulepreload`,dc=function(e){return`/games/moon-rangers/`+e},fc={},pc=function(e){return e.pathname.endsWith(`.css`)},mc=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},hc=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=dc(t,n);let r=s(t),i=pc(r);return mc(fc,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:uc,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{t.addEventListener(`load`,e),t.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${r}`)))})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},gc=new Lt,_c=()=>{},vc=new R,yc=new R,bc=26,xc=8.5,Sc=.5,Cc=1.35,wc=18,Tc=.7,Ec=.45,Dc=1,Oc=e=>Math.atan2(Math.sin(e),Math.cos(e));function kc(e,t){let n=e.clone(),r=t.isColor?t:new B(t);return n.onBeforeCompile=e=>{e.uniforms.uTeam={value:r},e.fragmentShader=e.fragmentShader.replace(`void main() {`,`uniform vec3 uTeam;
void main() {`).replace(`#include <map_fragment>`,`#include <map_fragment>
      {
        // Suit texels are a dark purple (b > r > g); fur is orange, muzzle white
        vec3 c = diffuseColor.rgb;
        float suit = smoothstep(0.0, 0.02, c.b - c.r) * smoothstep(0.0, 0.02, c.b - c.g) * (1.0 - smoothstep(0.25, 0.4, c.b));
        float shade = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)) / 0.05, 0.35, 1.6);
        diffuseColor.rgb = mix(c, uTeam * shade * 0.6, suit);
      }`)},n.customProgramCacheKey=()=>`fox-suit-tint`,n}var Ac=.025,jc=[3373055,16724770];function Mc(e,t){let n=new L({color:jc[e===0?0:1],side:1});return n.onBeforeCompile=e=>{e.uniforms.uOutlineWidth={value:t},e.vertexShader=e.vertexShader.replace(`void main() {`,`uniform float uOutlineWidth;
void main() {`).replace(`#include <skinning_vertex>`,`#include <skinning_vertex>
#ifdef USE_SKINNING
  transformed += normalize( objectNormal ) * uOutlineWidth;
#endif`)},n.customProgramCacheKey=()=>`team-outline`,n}gc.layers.set(1);var Nc=4,Pc=30,Fc=2.5,Ic=.12,Lc=18,Rc=.4,zc=e=>e<=5?.6:e<=9?.5:e<=14?.42:e<=22?.32:.2,Bc=1.2,Vc=3.5,Hc=3.5,Uc=2.8,Wc=class e{constructor(e,t,n,r=`rifleman`,i=null){this.scene=e,this.health=100,this.alive=!0,this._timer=0,this.role=r,this.skill=sc.medium,this.gunId=oc(r),this._hitObjects=i,this._posX=t,this._posZ=n,this._startX=t,this._startZ=n,this._x=t,this._z=n,this._flankBias=(Math.random()-.5)*8,this._state=`engage`,this._stateTimer=0,this._strafeDir=Math.random()<.5?1:-1,this._strafeTimer=0,this._attackCooldown=Math.random()*Fc,this._abilityCooldown=8+Math.random()*6,this._abilityActive=!1,this._abilityTimer=0,this._target=null,this.getCandidates=null,this._targetSelectTimer=0,this.onFire=null,this.onAbility=null,this.onRespawn=null,this.nav=null,this._waypoint=null,this._pathTimer=0,this._sightTimer=Math.random()*.3,this._hasLos=!1,this.spawnPositions=null,this.losBlockers=null,this._legPhase=Math.random()*Math.PI*2,this._moving=!1,this.gravity=bc,this._posY=0,this._vy=0,this._airborne=!1,this._climb=null,this._plan=null,this._climbTimer=3+Math.random()*6,this._crouch=!1,this._crouchTimer=3+Math.random()*6,this._jumpTimer=4+Math.random()*6,this._aimPause=0,this._aimTimer=0,this._hasLos=!1,this._velX=0,this._velZ=0,this._team=1,this._foxAnimator=null,this._buildMeshes(e),this._applyRoleAppearance()}_buildMeshes(e){this._root=new f,this._root.position.set(this._posX,0,this._posZ),e.add(this._root),this._modelGroup=new T,this._root.add(this._modelGroup);let t=new j({color:3821664}),n=new P(.19,.72,.22);this._legL=new z(n,t),this._legR=new z(n,t),this._legL.position.set(-.15,.36,0),this._legR.position.set(.15,.36,0),this._legL.castShadow=!0,this._legR.castShadow=!0,this._root.add(this._legL),this._root.add(this._legR);let r=new P(.16,.08,.32),i=new z(r,t),a=new z(r,t);i.position.set(-.15,.04,.05),a.position.set(.15,.04,.05),this._root.add(i,a);let o=new P(.58,1.05,.33);this._bodyMat=new j({color:4875904}),this.body=new z(o,this._bodyMat),this.body.position.y=1.24,this.body.castShadow=!0,this.body.userData.dummy=this,this.body.userData.isHead=!1,this._root.add(this.body),this._chestMat=new j({color:3822960});let s=new z(new P(.36,.48,.08),this._chestMat);s.position.set(0,1.32,.19),this._root.add(s),this._shoulderMat=new j({color:3821664});let c=new P(.22,.18,.24),l=new z(c,this._shoulderMat),u=new z(c,this._shoulderMat);l.position.set(-.38,1.64,0),u.position.set(.38,1.64,0),this._root.add(l,u);let d=new P(.14,.44,.16),m=new z(d,this._bodyMat),h=new z(d,this._bodyMat);m.position.set(-.38,1.33,0),h.position.set(.38,1.33,0),this._root.add(m,h);let g=new P(.11,.36,.13);this._armMat=new j({color:2701376});let _=new z(g,this._armMat),v=new z(g,this._armMat);_.position.set(-.38,.99,.02),v.position.set(.38,.99,.02),this._root.add(_,v);let y=new z(new p(.08,.1,.18,6),this._bodyMat);y.position.y=1.85,this._root.add(y);let b=new P(.34,.3,.3);this._headMat=new j({color:13386803}),this.head=new z(b,this._headMat),this.head.position.y=2.08,this.head.castShadow=!0,this.head.userData.dummy=this,this.head.userData.isHead=!0,this._root.add(this.head),this._helmetMat=new j({color:11153440});let x=new z(new C(.2,7,5,0,Math.PI*2,0,Math.PI/2),this._helmetMat);x.position.y=2.09,this._root.add(x);let S=new j({color:1120288}),w=new z(new P(.3,.1,.04),S);w.position.set(0,2.1,.17),this._root.add(w),this._weapMat=new j({color:1710618});let E=new z(new P(.07,.1,.38),this._weapMat);E.position.set(-.36,1.08,.26);let D=new z(new P(.04,.04,.22),this._weapMat);D.position.set(-.36,1.11,.47);let O=new z(new P(.06,.08,.15),this._weapMat);O.position.set(-.36,1.04,.09),this._weapMesh=E,this._root.add(E,D,O);let ee=new ie(.6,.06);this._barMat=new L({color:65365,side:2}),this._bar=new z(ee,this._barMat),this._bar.position.y=2.55,this._bar.rotation.x=-.25,this._root.add(this._bar),this._muzzle=null,this._bakeStaticDecor(),this._trySwapModel()}_bakeStaticDecor(){let e=new Set([this._legL,this._legR,this.body,this.head,this._bar,this._modelGroup]),t=new Map,n=[];for(let r of this._root.children.slice()){if(e.has(r)||!r.isMesh)continue;r.updateMatrix();let i=r.geometry.clone();i.applyMatrix4(r.matrix),t.has(r.material)||t.set(r.material,[]),t.get(r.material).push(i),n.push(r)}n.forEach(e=>this._root.remove(e));for(let[e,n]of t){let t=dt(n,!1);n.forEach(e=>e.dispose()),t&&this._root.add(new z(t,e))}}async _trySwapModel(){let{loadFoxModel:e}=await hc(async()=>{let{loadFoxModel:e}=await import(`./Assets-CunVNuve.js`).then(e=>e.t);return{loadFoxModel:e}},__vite__mapDeps([0,1,2])),{clone:t}=await hc(async()=>{let{clone:e}=await import(`./SkeletonUtils-CZe9l4Nj.js`).then(e=>e.t);return{clone:e}},__vite__mapDeps([2,1])),{FoxAnimator:n}=await hc(async()=>{let{FoxAnimator:e}=await Promise.resolve().then(()=>jg);return{FoxAnimator:e}},void 0),r=await e();if(!r)return;let i=t(r.scene),a=i.getObjectByName(`Sun`);a&&a.parent?.remove(a),i.updateMatrixWorld(!0),i.traverse(e=>{e.isSkinnedMesh&&e.skeleton.pose()}),i.updateMatrixWorld(!0);let o=new Tt().setFromObject(i,!0),s=2/(o.max.y-o.min.y||1);i.scale.setScalar(s),i.position.set(0,-o.min.y*s,0),i.updateMatrixWorld(!0),i.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0,e.frustumCulled=!1)});let c=this._team===0?3373055:16724770;i.traverse(e=>{if(!e.isMesh)return;let t=e.material?.name??``;/shirt/i.test(t)?e.material=kc(e.material,c):/headband/i.test(t)&&(e.material=e.material.clone(),e.material.color.set(c),e.material.emissive?.set(0))});let l=[];i.traverse(e=>{e.isMesh&&!/scar|beard/i.test(e.material?.name??``)&&l.push(e)});let u=Mc(this._team,Ac/s);this._outlineMat=u;for(let e of l){let t=e.isSkinnedMesh?new v(e.geometry,u):new z(e.geometry,u);e.isSkinnedMesh&&t.bind(e.skeleton,e.bindMatrix),t.position.copy(e.position),t.quaternion.copy(e.quaternion),t.scale.copy(e.scale),e.isSkinnedMesh||t.scale.multiplyScalar(1.04),t.renderOrder=-1,t.frustumCulled=!1,t.userData.isOutline=!0,e.parent.add(t),(this._outlines??=[]).push(t)}this._modelGroup.clear(),this._modelGroup.add(i),this._hbBones={hips:i.getObjectByName(`mixamorigHips`),neck:i.getObjectByName(`mixamorigNeck`),head:i.getObjectByName(`mixamorigHead`),headTop:i.getObjectByName(`mixamorigHeadTop_End`),lFoot:i.getObjectByName(`mixamorigLeftFoot`),rFoot:i.getObjectByName(`mixamorigRightFoot`)},Object.values(this._hbBones).some(e=>!e)&&(this._hbBones=null);for(let e of this._root.children)e.isMesh&&e!==this._bar&&(e.material.visible=!1);this._foxAnimator=new n(i,{onTurnComplete:e=>{this._root.rotation.y+=e}}),this._foxAnimator.update(0),this._glbLoaded=!0,this._fitHitboxes(),this._fox=i,await this.carry(this.gunId)}async carry(e){if(this.gunId=e,!this._fox)return;let{giveGun:t}=await hc(async()=>{let{giveGun:e}=await import(`./BotGun--Cf-IP8i.js`);return{giveGun:e}},__vite__mapDeps([3,0,1,2])),n=await t(this._fox,e);if(this.gunId!==e||!n)return n?.object.removeFromParent();this._gun?.object.removeFromParent(),this._gun=n}muzzleWorld(){return this._gun?this._gun.muzzle.getWorldPosition(new R):this._root.position.clone().setY(this._posY+1.2)}_applyRoleAppearance(){let e={rifleman:{body:2245802,head:13382434,chest:1717128,helmet:11149841},sniper:{body:3359778,head:8965154,chest:2372372,helmet:6728209},cqb:{body:5579281,head:16737826,chest:4460800,helmet:14500864},tank:{body:5588002,head:16755200,chest:4469521,helmet:14518272},healer:{body:1135923,head:2293640,chest:668450,helmet:1166438}},t=e[this.role]??e.rifleman;this._bodyMat.color.set(t.body),this._headMat.color.set(t.head),this._chestMat&&this._chestMat.color.set(t.chest),this._helmetMat&&this._helmetMat.color.set(t.helmet)}get root(){return this._root}get dead(){return!this.alive}setTarget(e){this._target=e}_selectTarget(){if(!this.getCandidates)return;let e=this.getCandidates().filter(e=>!e.dead);if(!e.length){this._target=null;return}let t=null,n=1/0;for(let r of e){let e=r.root.position,i=Math.hypot(e.x-this._posX,e.z-this._posZ);i<n&&(n=i,t=r)}this._target=t}setHighlight(e,t=!1){let n=this._outlineMat;if(n){n.color.set(e??jc[this._team===0?0:1]),n.depthTest=!(e!=null&&t),n.needsUpdate=!0;for(let e of this._outlines??[])e.renderOrder=n.depthTest?-1:999}}getMeshes(){return this._glbLoaded,[this.body,this.head]}applyTeamColor(e){this._team=e;let t=this._bodyMat.color.clone();e===0?(t.r*=.55,t.g*=.7,t.b=Math.min(1,t.b*1.6+.15)):(t.r=Math.min(1,t.r*1.6+.15),t.g*=.6,t.b*=.5),this._bodyMat.color.copy(t)}get maxHealth(){return this.role===`tank`?300:100}takeDamage(e,t){if(!this.alive)return!1;e=rc.scale(e,this._x,this._z);let n=this._abilityActive&&this.role===`tank`?e*.5:e;this.health=Math.max(0,this.health-n);let r=t?this._headMat:this._bodyMat,i=r.color.getHex();r.color.set(t?16776960:16777215),setTimeout(()=>{this.alive&&r.color.set(i)},t?120:80);let a=this.health/this.maxHealth;return this._bar.scale.x=Math.max(.01,a),this._barMat.color.set(a>.5?65365:a>.25?16755200:16720384),this.health<=0&&(this._die(t),!0)}_setHittable(e){let t=[this.body,this.head];this._modelGroup.traverse(e=>{e.isMesh&&t.push(e)});for(let n of t)e?delete n.raycast:n.raycast=_c}_die(e=!1){if(this.alive=!1,this._setHittable(!1),this._abilityActive=!1,this._timer=Nc,this._bodyMat.emissive&&this._bodyMat.emissive.set(0),this._headMat.emissive&&this._headMat.emissive.set(0),this._glbLoaded){this._foxAnimator?.playDeath({headshot:e,from:this._hitSide(),crouching:this._crouch});let t=this._root;setTimeout(()=>{this.alive||(t.visible=!1)},2500)}else this._root.visible=!1,this.body.visible=!1,this.head.visible=!1}_hitSide(){if(!this._target)return`front`;let e=this._target.root.position,t=Oc(Math.atan2(e.x-this._posX,e.z-this._posZ)-this._root.rotation.y);return Math.abs(t)<=Math.PI/4?`front`:Math.abs(t)>=Math.PI*3/4?`back`:t>0?`left`:`right`}_fitHitboxes(){let e=this._hbBones;if(!e)return;let t=(e,t)=>this._root.worldToLocal(e.getWorldPosition(t)),n=t(e.head,vc),r=t(e.headTop,yc),i=Math.max(.2,r.distanceTo(n))*1.5,a=.75;this.head.position.set(n.x+(r.x-n.x)*a,n.y+(r.y-n.y)*a,n.z+(r.z-n.z)*a),this.head.scale.set(i*.8/.34,i/.3,i*.7/.3);let o=t(e.neck,vc).y,s=Math.min(t(e.lFoot,yc).y,t(e.rFoot,yc).y)-.1,c=t(e.hips,yc),l=Math.max(.4,o-s);this.body.position.set(c.x,s+l/2,c.z),this.body.scale.set(.62/.58,l/1.05,.5/.33)}_respawnAt(e,t){this.nav&&!this.netDriven&&([e,t]=this.nav.nearestFree(e,t)),this._waypoint=null,this._pathTimer=0,this._posX=e,this._posZ=t,this._climb=this._plan=null,this._climbTimer=3+Math.random()*6,this._posY=0,this._vy=0,this._airborne=!1,this._crouch=!1,this._aimPause=0,this._x=e,this._z=t,this._root.position.set(e,0,t),this._root.visible=!0,this.alive=!0,this._setHittable(!0),this.health=this.maxHealth,this._abilityActive=!1,this._bar.scale.x=1,this._barMat.color.set(65365),this._attackCooldown=Fc*.5+Math.random()*Fc,this._abilityCooldown=8+Math.random()*6,this._targetSelectTimer=0,this._state=`engage`,this._foxAnimator?.reset(),this._glbLoaded||(this.body.visible=!0,this.head.visible=!0),this._applyRoleAppearance()}_nextWaypoint(e,t){if(!this.nav)return null;let n=this._waypoint,r=n&&Math.hypot(n[0]-this._posX,n[1]-this._posZ)<.35;return(this._pathTimer<=0||r)&&(this._pathTimer=.35+Math.random()*.15,this._waypoint=this.nav.nextPoint(this._posX,this._posZ,e,t)),this._waypoint}_tryMove(e,t){let n=this.nav,r=this._posX,i=this._posZ;if(n&&this._posY>.5)return this._moveAbove(e,t);if(n?.blocked(r,i)){let[a,o]=n.nearestFree(r,i),s=Math.hypot(a-r,o-i)||1,c=Math.min(s,Math.hypot(e,t));this._posX+=(a-r)/s*c,this._posZ+=(o-i)/s*c}else n?.blocked(r+e,i+t)?n.blocked(r+e,i)?n.blocked(r,i+t)||(this._posZ=i+t):this._posX=r+e:(this._posX=r+e,this._posZ=i+t)}_moveAbove(e,t){let n=this.nav,r=this._posX,i=this._posZ,a=this._posY,o=n.solidAt(r,i,a,.38),s=this._airborne||!this._plan&&this._state===`engage`,c=(e,t)=>n.inZone(e,t)&&(o||!n.solidAt(e,t,a,.38))&&(s||n.floorAt(e,t,a,.3)>a-.5);c(r+e,i+t)?(this._posX=r+e,this._posZ=i+t):c(r+e,i)?this._posX=r+e:c(r,i+t)&&(this._posZ=i+t)}_considerClimb(e){let t=this.nav,n=this._target.root.position,r=this._posY>.5?t.perchAt(this._posX,this._posZ,this._posY):null,i=null;if(n.y>.9&&e<30)Math.random()<.6&&(i=t.perchAt(n.x,n.z,n.y)??t.perches.find(e=>Math.abs(e.y-n.y)<1&&Math.hypot(e.x-n.x,e.z-n.z)<14)??null);else if(!r&&this._hasLos&&e<28&&Math.random()<.55){let e=t.perches.filter(e=>Math.hypot(e.x-this._posX,e.z-this._posZ)<12);i=e[Math.floor(Math.random()*e.length)]??null}if(!i||i===r)return;let a=t.climbRoute(this._posX,this._posZ,r,i);a?.length&&a.length<=6&&(this._plan={steps:a,time:0,hold:5+Math.random()*6})}_followClimb(e){let t=this._plan,n=t.steps[0];if(!n)return t.hold-=e,(t.hold<=0||this._posY<.5)&&(this._plan=null),null;t.time+=e;let r=n.from?Math.abs(this._posY-n.from.y)>.5:this._posY>.5;if(t.time>10||r&&!this._airborne)return this._plan=null,null;let i=n.ax-this._posX,a=n.az-this._posZ;if(Math.hypot(i,a)<.3&&!this._airborne)return t.steps.shift(),t.time=0,this.nav.canStand(n.x,n.z,n.y,.3)?this._climb={t:0,x:this._posX,y:this._posY,z:this._posZ,end:n}:this._plan=null,null;let o=n.from?null:this._nextWaypoint(n.ax,n.az),s=o?o[0]-this._posX:i,c=o?o[1]-this._posZ:a,l=Math.hypot(s,c)||1;return{x:s/l,z:c/l}}_updateClimb(e){let t=this._climb;t.t=Math.min(1,t.t+e/(Ec+.08*(t.end.y-t.y)));let n=Math.min(1,t.t/.7),r=Math.max(0,(t.t-.45)/.55);return this._posY=t.y+(t.end.y-t.y)*(1-(1-n)**2),this._posX=t.x+(t.end.x-t.x)*r*r,this._posZ=t.z+(t.end.z-t.z)*r*r,this._airborne=t.t<1,this._vy=t.t<1?3:0,this._velX=this._velZ=0,t.t>=1&&(this._climb=null),Math.atan2(t.end.x-t.x,t.end.z-t.z)}setNetDriven(e){this.netDriven=!0,this.netId=e,this._snaps=[],this.getCandidates=null,this.getObjective=null}takeControl(){this.netDriven=!1,this._snaps=[],this._posX=this._x,this._posZ=this._z,this._vy=0,this._climb=this._plan=this._waypoint=null}pushNetState(e,t,n,r,i,a){let o=performance.now(),s=this._snaps[this._snaps.length-1];!a&&this.alive?this._die(!1):a&&!this.alive?(this._respawnAt(e,n),this._snaps=[{t:o,x:e,y:t,z:n,yaw:r}]):((!s||s.x!==e||s.y!==t||s.z!==n||s.yaw!==r)&&(s&&Math.hypot(e-s.x,n-s.z)>12&&(this._snaps=[]),this._snaps.push({t:o,x:e,y:t,z:n,yaw:r}),this._snaps.length>20&&this._snaps.shift()),this._netCrouch=!!i)}_netUpdate(e){if(!this.alive){this._foxAnimator?.update(e);return}let t=this._snaps;if(!t.length)return;let n=performance.now()-100,r=t[0],i=t[0];for(let e=t.length-1;e>=0;e--)if(t[e].t<=n){r=t[e],i=t[e+1]??t[e];break}let a=i.t-r.t,o=a>0?Math.min(1,Math.max(0,(n-r.t)/a)):1,s=r.x+(i.x-r.x)*o,c=r.y+(i.y-r.y)*o,l=r.z+(i.z-r.z)*o,u=r.yaw+Oc(i.yaw-r.yaw)*o;if(e>0){let t=Math.min(1,e*10);this._velX+=((s-this._posX)/e-this._velX)*t,this._velZ+=((l-this._posZ)/e-this._velZ)*t}if(this._posX=s,this._posY=c,this._posZ=l,this._x=s,this._z=l,this._moving=Math.hypot(this._velX,this._velZ)>.6,this._airborne=c>(this.nav?.floorAt(s,l,c,.4)??0)+.08,this._crouch=this._netCrouch,this._root.position.set(s,c,l),this._root.rotation.y=u+Math.PI,this._foxAnimator){let t=this._root.rotation.y,n=Math.cos(t),r=Math.sin(t);this._foxAnimator.setInput({vx:this._velX*n-this._velZ*r,vz:this._velX*r+this._velZ*n,crouch:this._crouch,airborne:this._airborne,vy:0,aiming:!0}),this._foxAnimator.update(e),this._fitHitboxes()}}update(t){if(this.netDriven)return this._netUpdate(t);if(!this.alive){if(this._foxAnimator?.update(t),this._timer-=t,this._timer<=0){let[e,t]=this._pickRespawnPos();this._respawnAt(e,t),this.onRespawn?.()}return}let n=Vc*this.skill.speed;this._stateTimer+=t,this._strafeTimer+=t,this._pathTimer-=t,this._sightTimer-=t,this.getCandidates&&(this._target?.dead?(this._selectTarget(),this._targetSelectTimer=.5):(this._targetSelectTimer-=t,this._targetSelectTimer<=0&&(this._targetSelectTimer=.5,this._selectTarget())));let r=0,i=0,a=this._root.rotation.y,o=!1;if(this._target&&!this._target.dead){let o=this._target.root.position.x,s=this._target.root.position.z,c=o-this._posX,l=s-this._posZ,u=Math.hypot(c,l)||.001;a=Math.atan2(c,l);let d=c/u,f=l/u,p=f,m=-d;if(this._sightTimer<=0){this._sightTimer=.3;let e=this._hasLos;this._hasLos=this._hasLineOfSight(vc.set(this._posX,this._posY+1.2,this._posZ).clone(),this._target.root.position.clone().setY(this._target.root.position.y+1.2)),this._hasLos&&!e&&(this._attackCooldown=this._sinceBurst>Fc?Rc*this.skill.reaction*(1+Math.random()):Math.max(this._attackCooldown,Rc*this.skill.reaction))}if(this._hasLos?u<Hc?this._state=`retreat`:u<=8.5&&this._state===`engage`?(this._state=`strafe`,this._stateTimer=0,this._strafeTimer=0):(u>11&&this._state===`strafe`||this._state===`retreat`&&u>Hc*2)&&(this._state=`engage`):this._state=`engage`,this._strafeTimer>Uc&&(this._strafeTimer=0,this._strafeDir*=-1),this._state===`engage`){let e=this._nextWaypoint(o,s),t=o+p*this._flankBias,a=s+m*this._flankBias,c=this._hasLos&&!this.nav?.blocked(t,a),l=e?e[0]:c?t:o,d=e?e[1]:c?a:s,f=l-this._posX,h=d-this._posZ,g=Math.hypot(f,h)||.001,_=u>wc?Cc:1;r=f/g*n*_,i=h/g*n*_}else this._state===`strafe`?(r=p*this._strafeDir*n*.85,i=m*this._strafeDir*n*.85):this._state===`retreat`&&(r=-d*n,i=-f*n);if(this._state===`strafe`&&!this._airborne?(this._crouchTimer-=t,this._crouchTimer<=0&&(this._crouch=!this._crouch&&Math.random()<.6,this._crouchTimer=this._crouch?1.5+Math.random()*1.5:4+Math.random()*5),this._jumpTimer-=t,this._jumpTimer<=0&&!this._crouch&&(this._jumpTimer=5+Math.random()*5,this._airborne=!0,this._vy=xc)):this._state!==`strafe`&&(this._crouch=!1),this._crouch&&(r*=Sc,i*=Sc),this._abilityCooldown-=t,this._abilityCooldown<=0&&(this._abilityCooldown=this._getAbilityCooldown(),this._triggerAbility(u)),this._abilityActive&&(this._abilityTimer-=t,this._abilityTimer<=0&&(this._abilityActive=!1,this._applyRoleAppearance())),this._attackCooldown-=t,this._sinceBurst=(this._sinceBurst??99)+t,this._attackCooldown<=0&&u<=Pc&&!this._climb){let t=new R(this._posX,this._posY+(this._crouch?.8:1.2),this._posZ),n=this._target.root.position.clone().setY(this._target.root.position.y+1.2);if(this._hasLos=this._hasLineOfSight(t,n),!this._hasLos)this._attackCooldown=.4,this._burst=0;else{this._burst=(this._burst||this.skill.burst)-1,this._sinceBurst=0,this._aimPause=Tc,this._aimTimer=1.5,this._attackCooldown=this._burst?Ic:Fc*this.skill.interval*(.8+Math.random()*.4);let t=this._target,r=t instanceof e,i=Math.random()<zc(u)*this.skill.hit*(r?Bc:t.isSprinting?.7:1),a=u/55;n.x+=(r?t._velX:t.velocity.x)*a,n.z+=(r?t._velZ:t.velocity.z)*a,this._fireFlash(),this.onFire?.(this.muzzleWorld(),n,i,Math.round(Lc*this.skill.damage),t)}}}let s=this.getObjective?.()??null;if(s){let e=s.x-this._posX,t=s.z-this._posZ,c=Math.hypot(e,t),l=this._target&&!this._target.dead?this._target.root.position:null,u=l?Math.hypot(l.x-this._posX,l.z-this._posZ):1/0;if(c>(s.r??2)+1.5&&u>Hc*1.5){let e=this._nextWaypoint(s.x,s.z),t=e?e[0]:s.x,l=e?e[1]:s.z,d=t-this._posX,f=l-this._posZ,p=Math.hypot(d,f)||.001,m=n*(c>wc&&u>Pc?Cc:1);r=d/p*m,i=f/p*m,this._crouch=!1,o=!0,u>Pc&&(a=Math.atan2(d,f))}}if(this.nav){o&&!this._climb&&(this._plan=null),this._climbTimer-=t,this._climbTimer<=0&&!this._plan&&!o&&!this._airborne&&this._target&&!this._target.dead&&(this._climbTimer=3+Math.random()*4,this._considerClimb(Math.hypot(this._target.root.position.x-this._posX,this._target.root.position.z-this._posZ)));let e=this._plan&&!this._climb&&this._followClimb(t);e&&(r=e.x*n,i=e.z*n,this._crouch=!1,this._hasLos||(a=Math.atan2(e.x,e.z)))}this._climb&&(a=this._updateClimb(t),r=i=0),this._aimPause>0&&(this._aimPause-=t,this._airborne||(r=0,i=0)),this._aimTimer>0&&(this._aimTimer-=t),this._moving=r!==0||i!==0;let c=this._posX,l=this._posZ;if(this._moving&&this._tryMove(r*t,i*t),t>0&&!this._climb&&(this._velX=(this._posX-c)/t,this._velZ=(this._posZ-l)/t),this._moving&&t>0){let e=Math.hypot(r,i),n=Math.hypot(this._velX,this._velZ);this._blockedTime=n<e*.3?(this._blockedTime??0)+t:0,this._blockedTime>.6&&(this._blockedTime=0,this._state===`retreat`&&(this._state=`strafe`),this._strafeDir*=-1,this._strafeTimer=0,this._flankBias=-(this._flankBias??0))}else this._blockedTime=0;if(!this._climb){let e=this.nav?.floorAt(this._posX,this._posZ,this._posY,.4)??0;if(!this._airborne&&this._posY>e+.05&&(this._airborne=!0,this._vy=0),this._airborne){let n=this._vy>0?(this.nav?.ceilingAt(this._posX,this._posZ,this._posY,.6)??1/0)-2:1/0;this._posY+=this._vy*t,this._vy-=this.gravity*t,this._posY>n&&(this._posY=Math.max(e,n),this._vy=0)}(!this._airborne||this._vy<=0&&this._posY<=e)&&(this._posY=e,this._vy=0,this._airborne=!1)}this._root.position.set(this._posX,this._posY,this._posZ);let u=this._foxAnimator,d=Oc(a-this._root.rotation.y);if(u?.isTurning||u?.isLoaded&&!this._moving&&!this._airborne&&Math.abs(d)>Dc&&u.playTurn(Math.sign(d))||(this._root.rotation.y+=d*Math.min(t*10,1)),this._x=this._posX,this._z=this._posZ,this._foxAnimator){let e=this._root.rotation.y,n=Math.cos(e),r=Math.sin(e);this._foxAnimator.setInput({vx:this._velX*n-this._velZ*r,vz:this._velX*r+this._velZ*n,crouch:this._crouch,airborne:this._airborne,vy:this._vy,aiming:this._aimTimer>0||this._hasLos&&!!this._target&&!this._target.dead}),(this._target?Math.hypot(this._posX-this._target.root.position.x,this._posZ-this._target.root.position.z):0)<45&&this._foxAnimator.update(t),this._fitHitboxes()}if(!this._glbLoaded){if(this._moving){this._legPhase+=t*9;let e=Math.sin(this._legPhase);this._legL.position.y=.36+e*.1,this._legR.position.y=.36-e*.1,this._legL.rotation.x=e*.35,this._legR.rotation.x=-e*.35,this.body.position.y=1.24+Math.abs(e)*.03}else this._legL.position.y=.36,this._legR.position.y=.36,this._legL.rotation.x=0,this._legR.rotation.x=0,this.body.position.y=1.24}}_hasLineOfSight(e,t){if(!this.losBlockers?.length)return!0;let n=t.clone().sub(e),r=n.length();return gc.set(e,n.normalize()),gc.far=r-.5,gc.intersectObjects(this.losBlockers,!1).length===0}_pickRespawnPos(){if(!this.spawnPositions?.length)return[this._startX,this._startZ];let e=this._target?.root.position.x??this._startX,t=this._target?.root.position.z??this._startZ,n=this.spawnPositions[0],r=0;for(let i of this.spawnPositions){let a=Math.hypot(i[0]-e,i[1]-t);a>r&&(r=a,n=i)}return n}_getAbilityCooldown(){return({rifleman:10,sniper:15,cqb:12,tank:12,healer:14}[this.role]??12)+(Math.random()-.5)*4}_triggerAbility(e){let t=new R(this._posX,this._posY+1,this._posZ);switch(this.onAbility?.(this.role,t),this.role){case`tank`:this._abilityActive=!0,this._abilityTimer=4,this._bodyMat.color.set(65416),this._bodyMat.emissive?.set(65348);break;case`healer`:this.health=this.maxHealth,this._bar.scale.x=1,this._barMat.color.set(65365),this._bodyMat.color.set(4521898),setTimeout(()=>{this.alive&&this._applyRoleAppearance()},600);break;case`cqb`:this._abilityActive=!0,this._abilityTimer=2,this._bodyMat.color.set(16737792);break;case`sniper`:this._bodyMat.color.set(16772608),this._headMat.color.set(16772608),setTimeout(()=>{this.alive&&this._applyRoleAppearance()},500);break;case`rifleman`:this._bodyMat.color.set(16746496),setTimeout(()=>{this.alive&&this._applyRoleAppearance()},300)}}_fireFlash(){if(this._foxAnimator?.triggerShoot(),!this._glbLoaded){let e=this._bodyMat.color.getHex();this._bodyMat.color.set(16720384),setTimeout(()=>{this.alive&&this._bodyMat.color.set(e)},120)}}},Gc=50,Kc=1.5,qc=18,Jc=null;function Yc(){if(Jc)return Jc;let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`#fff`),n.addColorStop(.4,`#666`),n.addColorStop(1,`#000`),t.fillStyle=n,t.fillRect(0,0,64,64),Jc=new Ke(e)}var Xc=class{constructor(e,t,n){this._pos=new R(t,0,n),this.active=!0,this._timer=0;let r=new P(.4,.4,.4),i=new j({color:678442,emissive:new B(45120)});this._mesh=new z(r,i),this._mesh.position.set(t,.42,n),this._mesh.castShadow=!0,e.add(this._mesh);let a=new P(.08,.3,.08),o=new j({color:16777215}),s=new z(a,o);s.position.set(0,.01,0),this._mesh.add(s);let c=new z(new P(.3,.08,.08),o);c.position.set(0,.01,0),this._mesh.add(c),this._glow=new z(new Ot(1.9,24),new L({map:Yc(),color:65365,transparent:!0,opacity:.55,depthWrite:!1,blending:2})),this._glow.rotation.x=-Math.PI/2,this._glow.position.set(t,.03,n),e.add(this._glow);let l=new Mt(.6,.75,24),u=new L({color:65365,side:2,transparent:!0,opacity:.5});this._ring=new z(l,u),this._ring.rotation.x=-Math.PI/2,this._ring.position.set(t,.02,n),e.add(this._ring)}tryPickup(e){if(!this.active||e.dead||e.hp>=e.maxHp)return!1;let t=e.root.position.x-this._pos.x,n=e.root.position.z-this._pos.z;return Math.hypot(t,n)>Kc?!1:(e.hp=Math.min(e.maxHp,e.hp+Gc),e._updateHealthHUD(),this.take(),!0)}take(){this.active=!1,this._mesh.visible=!1,this._ring.visible=!1,this._glow.visible=!1,this._timer=qc}update(e){if(!this.active){this._timer-=e,this._timer<=0&&(this.active=!0,this._mesh.visible=!0,this._ring.visible=!0,this._glow.visible=!0);return}let t=performance.now()*.001;this._mesh.rotation.y+=e*1.8,this._mesh.position.y=.42+.07*Math.sin(t*2),this._glow.material.opacity=.5+.12*Math.sin(t*3),this._ring.material.opacity=.35+.2*Math.sin(t*2)}},Zc=.5,Qc=.4,$c=.35,el=1.7,tl=.35,nl=.15,rl=2.6,il=.35,al=Math.SQRT2,ol=class{constructor(e){this.zones=e.walkableZones,this.boxes=e.hitObjects.map(e=>{let{width:t,height:n,depth:r}=e.geometry.parameters,{x:i,y:a,z:o}=e.position;return{mesh:e,x0:i-t/2,x1:i+t/2,y0:a-n/2,y1:a+n/2,z0:o-r/2,z1:o+r/2}}).filter(e=>e.y1>nl),this.minX=Math.min(...this.zones.map(e=>e.xMin)),this.minZ=Math.min(...this.zones.map(e=>e.zMin)),this.cols=Math.ceil((Math.max(...this.zones.map(e=>e.xMax))-this.minX)/Zc),this.rows=Math.ceil((Math.max(...this.zones.map(e=>e.zMax))-this.minZ)/Zc);let t=this.cols*this.rows;this.grid=new Uint8Array(t),this._g=new Float32Array(t),this._from=new Int32Array(t),this._seen=new Uint32Array(t),this._done=new Uint32Array(t),this._search=0,this.rebuild()}rebuild(){this.active=this.boxes.filter(e=>!e.mesh.userData.broken),this._perches=null,this.walls=this.active.filter(e=>e.y0<el&&e.y1>tl);for(let e=0;e<this.grid.length;e++){let[t,n]=this._centre(e);this.grid[e]=+!!this.blocked(t,n)}}inZone(e,t,n=$c){return this.zones.some(r=>e>=r.xMin+n&&e<=r.xMax-n&&t>=r.zMin+n&&t<=r.zMax-n)}blocked(e,t){return!this.inZone(e,t)||this.walls.some(n=>sl(n,e,t,Qc))}solidAt(e,t,n,r){return this.active.some(i=>i.y1>n+tl&&i.y0<n+el&&sl(i,e,t,r))}floorAt(e,t,n,r){let i=0;for(let a of this.active)a.y1>i&&a.y1<=n+tl&&sl(a,e,t,r*.7)&&(i=a.y1);return i}ceilingAt(e,t,n,r){let i=1/0;for(let a of this.active)a.y0<i&&a.y0>=n+el-.05&&sl(a,e,t,r*.7)&&(i=a.y0);return i}canStand(e,t,n,r=Qc){return this.inZone(e,t)&&Math.abs(this.floorAt(e,t,n,r)-n)<.05&&!this.solidAt(e,t,n,r)}ledge(e,t,n,r,i,a=rl){let o=null;for(let s of this.active)s.y1<=n+tl||s.y1>n+a||o&&s.y1<=o.y1||Math.min(s.x1-s.x0,s.z1-s.z0)<il||sl(s,e+r*.35,t+i*.35,Qc)&&(o=s);if(!o||this.active.some(r=>r.y0>n+.5&&r.y0<o.y1+el&&r.y1>n+el&&sl(r,e,t,.2)))return null;for(let n of[.55,.75,.95]){let a=e+r*n,s=t+i*n;if(this.canStand(a,s,o.y1,.35))return{x:a,y:o.y1,z:s}}return null}get perches(){if(this._perches)return this._perches;let e=this.active.filter(e=>e.y1>.6&&e.y1<7&&Math.min(e.x1-e.x0,e.z1-e.z0)>=.8).map(e=>({box:e,y:e.y1,x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2,links:[]}));for(let t of e){let{x0:n,x1:r,z0:i,z1:a}=t.box,o=[],s=(e,t)=>{let n=Math.max(1,Math.round(e/.8));for(let e=0;e<n;e++)t((e+.5)/n)};s(r-n,e=>{let t=n+(r-n)*e;o.push([t,i,0,1],[t,a,0,-1])}),s(a-i,e=>{let t=i+(a-i)*e;o.push([n,t,1,0],[r,t,-1,0])});for(let[n,r,i,a]of o){let o=n-i*.5,s=r-a*.5,c=t.y<=2.6&&!this.blocked(o,s)?null:e.find(e=>e!==t&&e.y<t.y&&t.y-e.y<=2.6&&sl(e.box,o,s,.01)&&this.canStand(o,s,e.y,.2));if(c===void 0)continue;let l=this.ledge(o,s,c?.y??0,i,a);l&&l.y===t.y&&t.links.push({from:c,ax:o,az:s,x:l.x,z:l.z,y:t.y})}}let t=new Set;for(let n=!0;n;){n=!1;for(let r of e)!t.has(r)&&r.links.some(e=>!e.from||t.has(e.from))&&(t.add(r),n=!0)}this._perches=e.filter(e=>t.has(e));for(let e of this._perches)e.links=e.links.filter(e=>!e.from||t.has(e.from));return this._perches}perchAt(e,t,n){return this.perches.find(r=>Math.abs(r.y-n)<.4&&sl(r.box,e,t,.3))??null}climbRoute(e,t,n,r){let i=new Map([[n,{cost:0,x:e,z:t}]]),a=[n];for(;a.length;){a.sort((e,t)=>i.get(e).cost-i.get(t).cost);let e=a.shift(),t=i.get(e);if(e===r){let e=[];for(let t=r;i.get(t).link;t=i.get(t).link.from)e.unshift(i.get(t).link);return e}for(let n of this.perches)for(let r of n.links){if(r.from!==e)continue;let o=t.cost+Math.hypot(r.ax-t.x,r.az-t.z)+1;o>=(i.get(n)?.cost??1/0)||(i.set(n,{cost:o,x:r.x,z:r.z,link:r}),a.includes(n)||a.push(n))}}return null}_cell(e,t){let n=Math.floor((e-this.minX)/Zc),r=Math.floor((t-this.minZ)/Zc);return n<0||r<0||n>=this.cols||r>=this.rows?-1:r*this.cols+n}_centre(e){return[this.minX+(e%this.cols+.5)*Zc,this.minZ+(Math.floor(e/this.cols)+.5)*Zc]}_free(e,t){let n=this._cell(e,t);return n>=0&&!this.grid[n]}clear(e,t,n,r){let i=Math.ceil(Math.hypot(n-e,r-t)/.2);for(let a=1;a<=i;a++)if(!this._free(e+(n-e)*a/i,t+(r-t)*a/i))return!1;return!0}_nearestFreeCell(e,t){let n=Math.max(0,Math.min(this.cols-1,Math.floor((e-this.minX)/Zc))),r=Math.max(0,Math.min(this.rows-1,Math.floor((t-this.minZ)/Zc))),i=-1,a=1/0;for(let o=0;o<40&&i<0;o++)for(let s=r-o;s<=r+o;s++)for(let c=n-o;c<=n+o;c++){if(Math.max(Math.abs(s-r),Math.abs(c-n))!==o||s<0||c<0||s>=this.rows||c>=this.cols)continue;let l=s*this.cols+c;if(this.grid[l])continue;let[u,d]=this._centre(l),f=(u-e)**2+(d-t)**2;f<a&&(a=f,i=l)}return i}nearestFree(e,t){if(!this.blocked(e,t))return[e,t];let n=this._nearestFreeCell(e,t);return n<0?[e,t]:this._centre(n)}nextPoint(e,t,n,r){if(this.clear(e,t,n,r))return null;let i=this._path(this._nearestFreeCell(e,t),this._nearestFreeCell(n,r));if(!i)return null;for(let n=i.length-1;n>0;n--){let[r,a]=this._centre(i[n]);if(this.clear(e,t,r,a))return[r,a]}return this._centre(i[Math.min(1,i.length-1)])}_path(e,t){if(e<0||t<0)return null;let{cols:n,rows:r,grid:i,_g:a,_from:o,_seen:s,_done:c}=this,l=++this._search,u=t%n,d=Math.floor(t/n),f=(e,t)=>{let n=Math.abs(e-u),r=Math.abs(t-d);return Math.max(n,r)+(al-1)*Math.min(n,r)},p=new cl;for(a[e]=0,s[e]=l,o[e]=-1,p.push(e,f(e%n,Math.floor(e/n)));p.size;){let e=p.pop();if(e===t){let t=[];for(let n=e;n!==-1;n=o[n])t.push(n);return t.reverse()}if(c[e]===l)continue;c[e]=l;let u=e%n,d=Math.floor(e/n);for(let t=-1;t<=1;t++)for(let m=-1;m<=1;m++){if(!t&&!m)continue;let h=u+m,g=d+t;if(h<0||g<0||h>=n||g>=r)continue;let _=g*n+h;if(i[_]||c[_]===l||t&&m&&(i[d*n+h]||i[g*n+u]))continue;let v=a[e]+(t&&m?al:1);s[_]===l&&v>=a[_]||(s[_]=l,a[_]=v,o[_]=e,p.push(_,v+f(h,g)))}}return null}};function sl(e,t,n,r){let i=t-Math.max(e.x0,Math.min(t,e.x1)),a=n-Math.max(e.z0,Math.min(n,e.z1));return i*i+a*a<r*r}var cl=class{constructor(){this.ids=[],this.keys=[]}get size(){return this.ids.length}push(e,t){let{ids:n,keys:r}=this,i=n.length;for(n.push(e),r.push(t);i>0;){let e=i-1>>1;if(r[e]<=t)break;n[i]=n[e],r[i]=r[e],i=e}n[i]=e,r[i]=t}pop(){let{ids:e,keys:t}=this,n=e[0],r=e.pop(),i=t.pop(),a=e.length;if(a){let n=0;for(;;){let r=2*n+1;if(r>=a||(r+1<a&&t[r+1]<t[r]&&r++,t[r]>=i))break;e[n]=e[r],t[n]=t[r],n=r}e[n]=r,t[n]=i}return n}},ll=26,ul=2.1,dl=11,fl=5,pl=11,ml=8,hl=1.65,gl=.5,_l=1.2,vl=3,yl=6,bl=.7,xl=1.3,Sl=.7,Cl=50,wl=38,Tl=13,El=1.7,Dl=.9,Ol=.002,kl=.4,Al=5,jl=.3,Ml=3,Nl=1.5,Pl=.35,Fl=class{constructor(e,t){this.camera=e,this.root=new f,this.pitchObj=new f,this.pitchObj.position.y=El,this.pitchObj.add(e),this.root.add(this.pitchObj),this.velocity=new R,this.onGround=!0,this.isCrouching=!1,this.isSprinting=!1,this.isTacSprint=!1,this.isSliding=!1,this._tacCharge=vl,this._tacArmed=!1,this._lastShiftTap=0,this._slideTimer=0,this._slideCd=0,this._slideDir=new R,this._wasSprinting=!1,this.inZeroG=!1,this.hp=100,this.maxHp=100,this.dead=!1,this.frozen=!1,this.onSkip=null,this._deathTimer=0,this.regen=!1,this._sinceHurt=0,this._iframes=0,this._damageTimer=0,this._killerName=``,this.moveSpeedMult=1,this.bubbleDomeActive=!1,this.overshield=0,this.isADS=!1,this.moonGravity=null,this.spawnPoint=new R(0,0,-33),this.weapon=null,this.onHit=null,this.onShot=null,this.onDeath=null,this.onRespawn=null,this.onAbility=null,this.onUltimate=null,this.ultReady=!1,this.walkableZones=null,this.nav=null,this._firing=!1,this.keys={},this.locked=!1,this.onPlaying=null,this.onLook=null,this.stick={x:0,z:0},this.stickSprint=!1,this.ledgeAhead=null,this._climb=null,this.crouchOn=!1,this._moveDir=new R,this._moveEuler=new D,this._dirEl=document.getElementById(`hit-dir`),this._dirTimer=0,this._stateEl=document.getElementById(`state`),this._zeroGEl=document.getElementById(`zero-g-badge`),this._hpBarEl=document.getElementById(`health-bar`),this._hpTextEl=document.getElementById(`health-text`),this._vignetteEl=document.getElementById(`damage-vignette`),this._deathEl=document.getElementById(`death-screen`),this._killedByEl=document.getElementById(`killed-by`),this._countdownEl=document.getElementById(`respawn-countdown`),this._initPointerLock(t),this._initInput(),this._updateHealthHUD()}takeDamage(e,t=`Enemy`,n=null){if(!(this.dead||this._iframes>0)){if(this.bubbleDomeActive&&(e=Math.ceil(e*.5)),this.overshield>0){let t=Math.min(this.overshield,e);this.overshield-=t,e-=t}if(this.hp=Math.max(0,this.hp-e),this._sinceHurt=0,this.onHurt?.(e),this._killerName=t,n&&(this._killerPos=n.clone()),this._damageTimer=Pl,this._updateHealthHUD(),n&&this._dirEl){let e=n.x-this.root.position.x,t=n.z-this.root.position.z,r=(this.root.rotation.y+Math.PI-Math.atan2(e,t))*(180/Math.PI);this._dirEl.style.transform=`rotate(${r}deg)`,this._dirEl.style.opacity=`1`,this._dirTimer=2.2}this.hp<=0&&this._die()}}_die(){this.dead=!0,this._deathTimer=Ml,this.velocity.set(0,0,0),this._firing=!1,this.weapon?.cancel?.(),this.crouchOn=this.stickSprint=!1,this._climb=this.ledgeAhead=null,this._killedByEl&&(this._killedByEl.textContent=`KILLED BY ${this._killerName.toUpperCase()}`),this._countdownEl&&(this._countdownEl.textContent=Math.ceil(Ml)),this._deathEl&&this._deathEl.classList.add(`visible`),this.onDeath?.(this._killerName)}_updateKillcam(e){let t=this.killcamTarget,n=t?._root?.position??this._killerPos;if(!n)return;let r=this.root.position.y+this.pitchObj.position.y,i=n.x-this.root.position.x,a=n.z-this.root.position.z,o=n.y+(t?1.2:0)-r,s=Math.atan2(-i,-a),c=Math.atan2(o,Math.hypot(i,a)),l=s-this.root.rotation.y;l=Math.atan2(Math.sin(l),Math.cos(l));let u=Math.min(1,e*5);this.root.rotation.y+=l*u,this.pitchObj.rotation.x+=(c-this.pitchObj.rotation.x)*u,this.pitchObj.position.y+=(.35-this.pitchObj.position.y)*Math.min(1,e*3)}_respawn(){this.killcamTarget=null,this._killerPos=null,this.dead=!1,this.hp=this.maxHp,this._iframes=Nl,this._damageTimer=0,this.beforeRespawn?.(),this.root.position.copy(this.spawnPoint),this.root.rotation.y=this.spawnYaw??0,this.velocity.set(0,0,0),this._deathEl&&this._deathEl.classList.remove(`visible`),this._vignetteEl&&(this._vignetteEl.style.opacity=0),this._updateHealthHUD(),this.onRespawn?.()}_updateHealthHUD(){let e=this.hp/this.maxHp;if(this._hpBarEl){this._hpBarEl.style.transform=`scaleX(${e})`;let t=e>.5?`#55ff88`:e>.25?`#ffaa00`:`#ff3322`;this._hpBarEl.style.background=t}this._hpTextEl&&(this._hpTextEl.textContent=this.hp,this._hpTextEl.style.color=e<=.25?`#ff3322`:`#fff`)}_initPointerLock(e){this._overlay=e,e.addEventListener(`click`,()=>this.resume()),document.addEventListener(`pointerlockchange`,()=>this._setPlaying(document.pointerLockElement===document.body)),document.addEventListener(`mousemove`,e=>{if(!this.locked||this.dead||!document.pointerLockElement)return;let t=Ol*(this.mouseSensitivity??1)*this.aimZoom;this.look(-e.movementX*t,(this.invertY?e.movementY:-e.movementY)*t)})}resume(){za.mode===`mouse`&&document.body.requestPointerLock?document.body.requestPointerLock()?.catch?.(()=>{}):this._setPlaying(!0)}pause(){document.pointerLockElement?document.exitPointerLock():this._setPlaying(!1)}_setPlaying(e){this.locked=e,this._overlay.classList.toggle(`hidden`,e),e||this.releaseAll(),this.onPlaying?.(e)}releaseAll(){this.keys={},this._firing=this.isADS=this.stickSprint=!1,this.stick.x=this.stick.z=0,this.onReleaseAll?.()}get aimZoom(){let e=this.gunFeel?this.gunFeel.adsProgress:+!!this.isADS;return 1+((this.weapon?.adsZoom??1)-1)*e}look(e,t){this.frozen||(this.root.rotation.y+=e,this.pitchObj.rotation.x=Math.max(-Math.PI/2,Math.min(Math.PI/2,this.pitchObj.rotation.x+t)),this.onLook?.(e))}get canAct(){return this.locked&&!this.dead&&!this.frozen}jump(){if(this.frozen)return this.onSkip?.();if(this.canAct){if(this.crouchOn=!1,this.ledgeAhead&&(za.touch||this._pushing>0))return this._startClimb(this.ledgeAhead);this.onGround&&=(this.velocity.y=this.inZeroG?pl:dl,!1)}}_startClimb(e){let t=this.root.position;this._climb={t:0,dur:.26+.1*(e.y-t.y),x:t.x,y:t.y,z:t.z,end:e},this.velocity.set(0,0,0),this._slideTimer=0,this.stickSprint=!1,this.ledgeAhead=null,this.onClimb?.(e.y-t.y)}get isClimbing(){return!!this._climb}_updateClimb(e){let t=this._climb,n=this.root.position;t.t=Math.min(1,t.t+e/t.dur);let r=Math.min(1,t.t/.7),i=Math.max(0,(t.t-.45)/.55);n.y=t.y+(t.end.y-t.y)*(1-(1-r)**2),n.x=t.x+(t.end.x-t.x)*i*i,n.z=t.z+(t.end.z-t.z)*i*i,this.onGround=!1,t.t>=1&&(this._climb=null,this.velocity.set(0,0,0),this.onGround=!0)}_lookForLedge(e){let t=this.root.position;this._pushing=e.lengthSq();let{x:n,z:r}=e;this._pushing||(n=-Math.sin(this.root.rotation.y),r=-Math.cos(this.root.rotation.y)),this.ledgeAhead=this.nav.ledge(t.x,t.z,t.y,n,r,this.onGround?rl:ul),this.ledgeAhead&&!this.onGround&&this._pushing&&this.velocity.y<3&&this._startClimb(this.ledgeAhead)}slide(){return!this.canAct||!this.isSprinting||!this.onGround||this._slideCd>0?!1:(this._slideTimer=bl,this._slideCd=1.6,this._slideDir.set(this.velocity.x,0,this.velocity.z).normalize(),this.stickSprint=!1,!0)}toggleCrouch(){this.canAct&&(this.slide()||(this.crouchOn=!this.crouchOn))}tacticalSprint(){this._tacCharge>.5&&(this._tacArmed=!0,this._lastShiftTap=performance.now())}reload(){this.canAct&&this.weapon?.startReload()}ability(){this.canAct&&this.onAbility?.()}ultimate(){this.canAct&&this.ultReady&&this.onUltimate?.()}_initInput(){document.addEventListener(`keydown`,e=>{if(e.target?.tagName===`INPUT`)return;let t=e.repeat||this.keys[e.code];if(this.keys[e.code]=!0,this.frozen&&this.locked&&!t&&(e.code===`Space`||e.code===`Enter`))return this.onSkip?.();if(this.canAct){if(!t&&(e.code===`ShiftLeft`||e.code===`ShiftRight`||e.code===`KeyW`)){let t=performance.now(),n=e.code===`KeyW`?`w`:`shift`;this._lastTapKey===n&&t-this._lastShiftTap<320&&this.tacticalSprint(),this._lastTapKey=n,this._lastShiftTap=t}!t&&(e.code===`KeyC`||e.code===`ControlLeft`)&&(this.crouchOn=!1,this.slide()),e.code===`Space`&&this.jump(),e.code===`KeyR`&&this.reload(),e.code===`KeyE`&&this.ability(),e.code===`KeyQ`&&this.ultimate()}}),document.addEventListener(`keyup`,e=>{this.keys[e.code]=!1}),document.addEventListener(`mousedown`,e=>{if(za.mode===`mouse`){if(this.frozen)return this.locked&&e.button===0?this.onSkip?.():void 0;this.locked&&!document.pointerLockElement&&this.resume(),e.button===0&&(this._firing=!0),e.button===2&&(this.isADS=!0)}}),document.addEventListener(`mouseup`,e=>{za.mode===`mouse`&&(e.button===0&&(this._firing=!1),e.button===2&&(this.isADS=!1))}),document.addEventListener(`contextmenu`,e=>{this.locked&&e.preventDefault()}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.locked&&this.pause()}),window.addEventListener(`blur`,()=>this.releaseAll())}update(e){if(this.dead){this._deathTimer-=e,this._updateKillcam(e),this._countdownEl&&(this._countdownEl.textContent=Math.ceil(Math.max(0,this._deathTimer))),this._deathTimer<=0&&this._respawn();return}if(this._iframes>0&&(this._iframes-=e),this._sinceHurt+=e,this.regen&&this.hp<this.maxHp&&this._sinceHurt>Al&&(this.hp=Math.min(this.maxHp,this.hp+this.maxHp*jl*e),this._updateHealthHUD()),this._dirTimer>0&&(this._dirTimer-=e,this._dirEl&&(this._dirEl.style.opacity=String(Math.min(1,this._dirTimer/.5)))),this._vignetteEl){if(this._damageTimer>0){this._damageTimer-=e;let t=this._damageTimer/Pl*.7;this._vignetteEl.style.opacity=t}else if(this.hp<=30){let e=.18+.12*Math.sin(performance.now()*.005);this._vignetteEl.style.opacity=e}else this._vignetteEl.style.opacity=0}if(this.weapon){let t=this.gunFeel;t&&t.weapon!==this.weapon&&t.attach(this.weapon),t?.update(e,this);let n=this._firing&&this.locked&&!this._climb&&(!t||t.canFire());if(this.locked||this.weapon.cancel?.(),this.weapon.setTrigger?.(n),this.weapon.update(e),n||this.locked&&this.weapon.wantsFire){let e=t?t.fire(this):this.weapon.tryFire();e&&(this.onShot?.(e),e.hit&&this.onHit&&this.onHit(e))}}this._slideCd>0&&(this._slideCd-=e),this._slideTimer>0&&(this._slideTimer-=e);let t=this._slideTimer>0&&this.onGround,n=!t&&!!(this.keys.KeyC||this.keys.ControlLeft||this.crouchOn),r=Math.min(1,Math.hypot(this.stick.x,this.stick.z)),i=!!(this.keys.KeyW||this.keys.KeyA||this.keys.KeyS||this.keys.KeyD);this.stickSprint&&(r<.75||this.stick.z>-.35)&&(this.stickSprint=!1);let a=(this.stickSprint||i&&!!(this.keys.ShiftLeft||this.keys.ShiftRight))&&!n&&!t&&!this._firing&&!this.isADS;a&&!this._wasSprinting&&performance.now()-this._lastShiftTap>320&&(this._tacArmed=!1);let o=a&&this._tacArmed&&this._tacCharge>0;o?this._tacCharge-=e:(a||(this._tacArmed=!1),this._tacCharge=Math.min(vl,this._tacCharge+e*vl/yl)),a&&this.gunFeel&&(this.gunFeel.tacticalSprintPenalty=o?1.8:1),this._wasSprinting=a,this.isCrouching=n||t,this.isSprinting=a,this.isTacSprint=o,this.isSliding=t;let s=t?Sl:n?Dl:El;this.pitchObj.position.y+=(s-this.pitchObj.position.y)*Math.min(e*(t?20:14),1);let c=ml*this.moveSpeedMult;if(a&&(c*=hl*(o?_l:1)),n&&(c*=gl),this.weapon?.isHeavyFiring&&(c*=.5),this.gunFeel&&(c*=this.gunFeel.moveMult),t){let e=this._slideTimer/bl,t=ml*this.moveSpeedMult*(gl+(hl*xl-gl)*e);this.velocity.x=this._slideDir.x*t,this.velocity.z=this._slideDir.z*t}let l=+!!this.keys.KeyD-!!this.keys.KeyA,u=+!!this.keys.KeyS-!!this.keys.KeyW;!l&&!u&&r>0&&(l=this.stick.x,u=this.stick.z,c*=a?1:r);let d=l!==0||u!==0,f=this._moveDir.set(l,0,u);d&&(f.normalize(),this._moveEuler.set(0,this.root.rotation.y,0),f.applyEuler(this._moveEuler));let p=this.nav,m=this.inZeroG?fl:this.moonGravity??ll;if(!t){if(this.onGround){let t=Math.min(Cl*e,1);this.velocity.x+=(f.x*c-this.velocity.x)*t,this.velocity.z+=(f.z*c-this.velocity.z)*t}else if(d){this.velocity.x+=f.x*wl*e,this.velocity.z+=f.z*wl*e;let t=Math.hypot(this.velocity.x,this.velocity.z);t>Tl&&(this.velocity.x*=Tl/t,this.velocity.z*=Tl/t)}}if(p&&!t&&!this._climb&&this._lookForLedge(f),this._climb)return this._updateClimb(e);this.velocity.y-=m*e;let h=this.root.position.x,g=this.root.position.z,_=this.root.position.y;this.root.position.x+=this.velocity.x*e,this.root.position.z+=this.velocity.z*e,this.root.position.y+=this.velocity.y*e,this.walkableZones&&(this._inZone(this.root.position.x,this.root.position.z)||(this.root.position.x=h,this.velocity.x=0,this._inZone(this.root.position.x,this.root.position.z)||(this.root.position.z=g,this.velocity.z=0)));let v=this.root.position;p&&!p.solidAt(h,g,_,kl)&&(p.solidAt(v.x,g,_,kl)&&(v.x=h,this.velocity.x=0),p.solidAt(v.x,v.z,_,kl)&&(v.z=g,this.velocity.z=0));let y=p?p.floorAt(v.x,v.z,_,kl):0;if(p&&this.velocity.y>0){let e=p.ceilingAt(v.x,v.z,_,kl)-El-.1;v.y>e&&(v.y=Math.max(y,e),this.velocity.y=0)}if(v.y<=y?(v.y=y,this.velocity.y=0,this.onGround=!0):this.onGround=!1,this.root.position.y<-30&&(this.root.position.copy(this.spawnPoint),this.velocity.set(0,0,0)),this._stateEl){let e=[];this.onGround||e.push(`AIRBORNE`),this.isSprinting&&e.push(`SPRINT`),this.isCrouching&&e.push(`CROUCH`),this._stateEl.textContent=e.join(`  ·  `)}this._zeroGEl&&this._zeroGEl.classList.toggle(`visible`,this.inZeroG)}canBeAt(e,t,n=this.root.position.y){return(!this.walkableZones||this._inZone(e,t))&&!this.nav?.solidAt(e,t,n,kl)}_inZone(e,t){let n=kl;return this.walkableZones.some(r=>e>=r.xMin+n&&e<=r.xMax-n&&t>=r.zMin+n&&t<=r.zMax-n)}},Il=()=>!1;function Ll(e){Il=e}function Rl(e){return!!e&&Il(e)}var zl=256,Bl=e=>()=>(e=e*16807%2147483647)/2147483647,Vl=e=>Math.max(0,Math.min(1,e));function Hl(e,t,n){let r=Bl(n),i=Float32Array.from({length:e*t},r),a=new Float32Array(zl*zl);for(let n=0;n<zl;n++)for(let r=0;r<zl;r++){let o=r/zl*e,s=n/zl*t,c=o|0,l=s|0,u=o-c,d=s-l,f=u*u*(3-2*u),p=d*d*(3-2*d),m=(c+1)%e,h=(l+1)%t,g=i[l*e+c],_=i[l*e+m],v=i[h*e+c],y=i[h*e+m];a[n*zl+r]=(g+(_-g)*f)*(1-p)+(v+(y-v)*f)*p}return a}var Ul={steel(e,t,n){let r=Hl(8,128,3),i=Hl(96,96,5),a=Bl(77);for(let t=0;t<e.length;t++)e[t]=.5+(r[t]-.5)*.07-Math.max(0,i[t]-.82)*1.6;for(let n=0;n<46;n++){let n=a()*zl,r=a()*zl,i=(a()-.5)*(a()<.25?2.6:.5),o=10+a()**2*110,s=.35+a()*.65;for(let a=0;a<o;a++,n+=Math.cos(i),r+=Math.sin(i)){let i=((r|0)+zl*4)%zl*zl+((n|0)+zl*4)%zl;t[i]=Math.max(t[i],s*Math.sin(a/o*Math.PI)),e[i]-=s*.1}}},rubber(e){for(let t=0;t<zl;t++)for(let n=0;n<zl;n++){let r=Math.abs((n+t)/16%1-.5),i=Math.abs((n-t+zl)/16%1-.5);e[t*zl+n]=Vl(1.25-Math.max(r,i)*2)*.55}},cloth(e){for(let t=0;t<zl;t++)for(let n=0;n<zl;n++){let r=((n>>2)+(t>>2))%2,i=(r?n:t)%4/4;e[t*zl+n]=.3+.32*Math.sin((i+.12)*Math.PI)+r*.05}},alien(e,t){let n=Bl(41),r=Array.from({length:144},(e,t)=>[(t%12+.15+n()*.7)/12,((t/12|0)+.15+n()*.7)/12]);for(let n=0;n<zl;n++)for(let i=0;i<zl;i++){let a=9,o=9,s=i/zl,c=n/zl,l=s*12|0,u=c*12|0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=r[(u+e+12)%12*12+(l+t+12)%12],i=Math.abs(n[0]-s),d=Math.abs(n[1]-c);i=Math.min(i,1-i),d=Math.min(d,1-d);let f=Math.hypot(i,d)*12;f<a?(o=a,a=f):f<o&&(o=f)}let d=Vl((o-a)*3.2),f=n*zl+i;e[f]=.2+.6*Math.sqrt(d),t[f]=Vl(1-d*2.4)**2}}},Wl={steel:{tile:150,bump:.5,wear:1},rubber:{tile:70,bump:.8,wear:0},cloth:{tile:60,bump:.7,wear:0},alien:{tile:150,bump:.75,wear:0}},Gl=new Map;function Kl(e){if(Gl.has(e))return Gl.get(e);let t=new Float32Array(zl*zl),n=new Float32Array(zl*zl),r=Hl(5,5,9),i=Hl(14,14,12),o=new Uint8Array(zl*zl*4);Ul[e](t,n);let s=(e,n)=>t[(n+zl)%zl*zl+(e+zl)%zl];for(let e=0,t=0;e<zl;e++)for(let a=0;a<zl;a++,t++)o[t*4]=Vl(.5+(s(a-1,e)-s(a+1,e))*1.6)*255,o[t*4+1]=Vl(.5+(s(a,e-1)-s(a,e+1))*1.6)*255,o[t*4+2]=n[t]*255,o[t*4+3]=Vl(r[t]*.65+i[t]*.35)*255;let c=new a(o,zl,zl);return c.wrapS=c.wrapT=pe,c.magFilter=M,c.minFilter=pt,c.generateMipmaps=!0,c.anisotropy=4,c.needsUpdate=!0,Gl.set(e,c),c}function ql(e,t){let n=Wl[t],r=t===`alien`;e.uniforms.uDetail={value:Kl(t)},e.vertexShader=`attribute float wear; varying float vWear; varying vec3 vPart, vPartN;\n${e.vertexShader}`.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vWear = wear; vPart = position; vPartN = normal;`),e.fragmentShader=`uniform sampler2D uDetail; varying float vWear; varying vec3 vPart, vPartN;\nvec4 dx, dy, dz; vec3 side; float marks, smudge, worn;\nuniform mat3 normalMatrix;\n${e.fragmentShader}`.replace(`#include <map_fragment>`,`
      vec3 at = vPart / ${n.tile.toFixed(1)};
      side = pow(abs(normalize(vPartN)), vec3(5.0)); side /= side.x + side.y + side.z;
      dx = texture2D(uDetail, at.zy); dy = texture2D(uDetail, at.xz); dz = texture2D(uDetail, at.xy);
      vec4 dt = dx * side.x + dy * side.y + dz * side.z;
      marks = dt.b; smudge = dt.a;
      worn = clamp(vWear * smoothstep(0.26, 0.5, smudge + marks * 0.4) ${n.wear?``:`* 0.0`}, 0.0, 1.0);
      ${r?`diffuseColor.rgb *= mix(1.15, 0.45, marks) * (0.75 + smudge * 0.5);`:`diffuseColor.rgb *= 0.72 + smudge * 0.56;
      ${t===`steel`?`diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7 + 0.05, marks * 0.8);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.9 + vec3(0.42, 0.44, 0.49), worn);`:``}`}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + (smudge - 0.5) * ${t===`steel`?`0.42`:`0.2`} - worn * 0.2 - marks * 0.12, 0.12, 1.0);`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
      vec3 bump = vec3(0.0, dx.g - 0.5, dx.r - 0.5) * side.x + vec3(dy.r - 0.5, 0.0, dy.g - 0.5) * side.y + vec3(dz.r - 0.5, dz.g - 0.5, 0.0) * side.z;
      normal = normalize(normal + normalize(normalMatrix * (bump + 1e-5)) * length(bump) * ${n.bump.toFixed(2)}); // the model is scaled, so keep only the direction`),r&&(e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`
      float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.2);
      vec3 sheen = 0.5 + 0.5 * cos(6.2832 * (vec3(0.78, 0.45, 0.12) + rim * 0.75 + smudge * 0.35)); // colour shifts with the angle, like a beetle
      outgoingLight += diffuseColor.rgb * sheen * rim * 2.6 + vec3(0.55, 0.06, 0.6) * marks * 0.16;
      #include <opaque_fragment>`))}function Jl(e){let t=new et,n=new P,r=(e,r,i,a,o,s,c,l)=>{let u=new z(n,new L({color:new B(e).multiplyScalar(r),side:2}));u.position.set(i,a,o),u.scale.set(s,c,l),t.add(u)};r(2765122,1,0,0,0,20,12,20),r(1314830,1,0,-5.8,0,20,.2,20),r(14674687,9,-2,5.6,1,7,.2,3),r(16773340,5,8,3,5,.2,3,5),r(13623551,4,-9,1.5,-2,.2,2.2,7),r(16723858,14,9.6,-.5,-4,.2,.35,9),r(2348543,14,-9.6,-1.5,3,.2,.35,9),r(16751168,8,0,.5,9.7,8,.3,.2);let i=new mn(e),a=i.fromScene(t,.02).texture;return i.dispose(),t.traverse(e=>e.material?.dispose()),n.dispose(),a}var Yl=150,Xl=null;function Zl(e){Xl=e}var Ql={value:1};function $l(e){let t=e=>Math.tan(e*Math.PI/360);return Ql.value=t(e)/t(56)}function eu(e,t=null){return e.onBeforeCompile=e=>{e.uniforms.gunZoom=Ql,e.vertexShader=`uniform float gunZoom;\n${e.vertexShader}`,e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
  gl_Position.xy *= gunZoom;
  gl_Position.z = -gl_Position.w + (gl_Position.z + gl_Position.w) * 0.1;`),t&&ql(e,t)},e.customProgramCacheKey=()=>`gun-near-depth-${t}`,e}function tu(e,{rough:t=.5,metalness:n=.7,env:r=.9,finish:i=n>=.5?`steel`:null}={}){return eu(new At({color:e,roughness:t,metalness:n,envMap:Xl,envMapIntensity:i===`steel`?r*1.7:r}),i)}function nu(e,t=2){return eu(new At({color:0,emissive:e,emissiveIntensity:t,roughness:1}))}function ru(e,{additive:t=!1,opacity:n=1}={}){return eu(new L({map:e,transparent:!0,opacity:n,depthWrite:!1,toneMapped:!1,side:2,blending:t?2:1}))}function iu(e,t=re){let n=new t;if(Array.isArray(e))return e.forEach(([e,t],r)=>r?n.lineTo(e,Yl-t):n.moveTo(e,Yl-t)),n.closePath(),n;let r=e.match(/[MLHVQZ]|-?[\d.]+/g),i=``,a=0,o=0,s=()=>Number(r.shift());for(;r.length;)if(/[A-Z]/.test(r[0])&&(i=r.shift()),i===`Z`)n.closePath();else if(i===`Q`){let e=s(),t=s();a=s(),o=s(),n.quadraticCurveTo(e,Yl-t,a,Yl-o)}else i===`H`?a=s():(i===`V`||(a=s()),o=s()),i===`M`?(n.moveTo(a,Yl-o),i=`L`):n.lineTo(a,Yl-o);return n}function au(e){let t=e.attributes.normal,n=new Float32Array(t.count);for(let e=0;e<n.length;e++){let r=Math.abs(t.getZ(e));n[e]=+(r>.12&&r<.97)}e.setAttribute(`wear`,new ze(n,1))}var ou=(e,t,n)=>e+(t-e)*n,su=class{constructor(){this.root=new T,this._batches=new Map,this._owned=[]}group(e=this.root,t=[0,Yl,0]){let n=new T;return n.position.set(t[0],Yl-t[1],t[2]??0),n.userData.pivot=n.position.clone(),e.add(n),n}add(e,t,n=this.root){let r=new R;for(let e=n;e&&e!==this.root;e=e.parent)r.add(e.position);e.translate(-r.x,-r.y,-r.z);let i=e.index?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))[`position`,`normal`,`uv`,`wear`].includes(e)||i.deleteAttribute(e);i.attributes.wear||i.setAttribute(`wear`,new ze(new Float32Array(i.attributes.position.count),1)),this._batches.has(n)||this._batches.set(n,new Map);let a=this._batches.get(n);a.has(t)||a.set(t,[]),a.get(t).push(i)}plate(e,t,n,{z:r=0,bevel:i=2.5,holes:a=[],group:o,round:s=1}={}){let l=iu(e);l.holes=a.map(e=>iu(e,ge));let u=Math.min(i,t*.45),d=new c(l,{depth:t-2*u,bevelEnabled:u>0,bevelThickness:u,bevelSize:u,bevelOffset:-u,bevelSegments:s,curveSegments:10});au(d),d.translate(0,0,r-(t-2*u)/2),this.add(d,n,o)}box(e,t,n,r,i,a,{z:o=0,rot:s=0,tilt:l=0,group:u}={}){let d=Math.min(1.3,Math.min(n,r,i)/5),f;if(d<.9)f=new P(n,r,i);else{let e=new re([[-1,-1],[1,-1],[1,1],[-1,1]].map(([e,t])=>new Ct(e*n/2,t*r/2)));f=new c(e,{depth:i-2*d,bevelThickness:d,bevelSize:d,bevelOffset:-d,bevelSegments:1}),f.translate(0,0,d-i/2),au(f)}l&&f.rotateX(l),s&&f.rotateZ(s),f.translate(e+n/2,Yl-(t+r/2),o),this.add(f,a,u)}tube(e,t,n,r,i,{z:a=0,r2:o=r,seg:s=20,open:c=!1,group:l}={}){let u=new p(o,r,n,s,1,c);u.rotateZ(-Math.PI/2),u.translate(e+n/2,Yl-t,a),this.add(u,i,l)}ring(e,t,n,r,i,{z:a=0,seg:o=28,group:s}={}){let c=new x(n,r,8,o);c.rotateY(Math.PI/2),c.translate(e,Yl-t,a),this.add(c,i,s)}disc(e,t,n,r,i,{z:a=0,seg:o=30,group:s}={}){let c=new p(n,n,r,o);c.rotateX(Math.PI/2),c.translate(e,Yl-t,a),this.add(c,i,s)}hoop(e,t,n,r,i,{z:a=0,seg:o=30,from:s=0,arc:c=Math.PI*2,group:l}={}){let u=new x(n,r,8,o,c);u.rotateZ(s),u.translate(e,Yl-t,a),this.add(u,i,l)}bolts(e,t,n,{r=3.2,group:i}={}){for(let[a,o]of e)for(let e of[-1,1]){let s=new p(r,r,2,10);s.rotateX(Math.PI/2),s.translate(a,Yl-o,e*t),this.add(s,n,i)}}pipe(e,t,n,{group:r,seg:i=18,round:a=8,squash:o=1,caps:s=!0,r2:c=t}={}){let l=e.map(([e,t,n=0])=>new R(e,Yl-t,n)),u=new Oe(l),d=new ve(u,i,1,a,!1),f=d.attributes.position,p=new R;for(let e=0;e<=i;e++){let n=u.getPointAt(e/i),r=ou(t,c,e/i);for(let t=0;t<=a;t++){let i=e*(a+1)+t;p.fromBufferAttribute(f,i).sub(n).multiplyScalar(r),f.setXYZ(i,n.x+p.x,n.y+p.y,n.z+p.z*o)}}if(o!==1&&d.computeVertexNormals(),this.add(d,n,r),s)for(let[e,i]of[[l[0],t],[l[l.length-1],c]])this.ball(e.x,Yl-e.y,e.z,i,n,{group:r,sz:o})}ball(e,t,n,r,i,{group:a,sx:o=1,sy:s=1,sz:c=1}={}){let l=new C(r,14,10);l.scale(o,s,c),l.translate(e,Yl-t,n),this.add(l,i,a)}shell(e,t,{group:n,steps:r=6,seg:i=22,z:a=0}={}){let o=e.map(([e,t,n,r])=>({x:e,c:Yl-(t+n)/2,h:Math.abs(n-t)/2,w:r})),s=e=>new Oe(o.map(t=>new R(t.x,t[e]*1,0)),!1,`centripetal`),c=s(`c`),l=s(`h`),u=s(`w`),d=(o.length-1)*r,f=[];for(let e=0;e<=d;e++){let t=e/d;f.push({x:c.getPoint(t).x,c:c.getPoint(t).y,h:Math.max(.05,l.getPoint(t).y),w:Math.max(.05,u.getPoint(t).y)})}let p=[],m=[],h=[];for(let[e,t]of f.entries())for(let n=0;n<=i;n++){let r=n/i*Math.PI*2,o=Math.cos(r),s=Math.sin(r),c=e=>Math.sign(e)*Math.abs(e)**.86;p.push(t.x,t.c+c(s)*t.h,a+c(o)*t.w),m.push(e/d,n/i)}for(let e=0;e<d;e++)for(let t=0;t<i;t++){let n=e*(i+1)+t,r=n+i+1;h.push(n,r,n+1,r,r+1,n+1)}for(let[e,t]of[[0,!0],[d,!1]]){let n=f[e],r=p.length/3;p.push(n.x,n.c,a),m.push(0,0);for(let n=0;n<i;n++){let a=e*(i+1)+n;t?h.push(r,a,a+1):h.push(r,a+1,a)}}let g=new mt;g.setAttribute(`position`,new ye(p,3)),g.setAttribute(`uv`,new ye(m,2)),g.setIndex(h),g.computeVertexNormals();let _=g.attributes.normal;for(let e=0;e<=d;e++){let t=e*(i+1),n=t+i,r=new R(_.getX(t)+_.getX(n),_.getY(t)+_.getY(n),_.getZ(t)+_.getZ(n)).normalize();_.setXYZ(t,r.x,r.y,r.z),_.setXYZ(n,r.x,r.y,r.z)}return this.add(g,t,n),(e,t)=>{let n=f.findIndex(t=>t.x>=e);n<1&&(n=n<0?f.length-1:1);let r=f[n-1],i=f[n],a=Math.min(1,Math.max(0,(e-r.x)/Math.max(1e-6,i.x-r.x))),o=Math.min(1,Math.abs(Yl-t-ou(r.c,i.c,a))/ou(r.h,i.h,a));return ou(r.w,i.w,a)*(1-o**(2/.86))**.43}}inlay(e,t,n,r,{group:i,lift:a=.4}={}){for(let o of[-1,1])this.pipe(e.map(([e,n])=>[e,n,o*(t(e,n)+a)]),n,r,{group:i,seg:28,round:6})}picture(e,t,n,{x:r,y:i,z:a=0,side:o=0,group:s=this.root}={}){let c=new z(new ie(t,n),e),l=new R;for(let e=s;e&&e!==this.root;e=e.parent)l.add(e.position);return c.position.set(r-l.x,Yl-i-l.y,a-l.z),o<0&&(c.rotation.y=Math.PI),s.add(c),this._owned.push(c.geometry),c}own(e){return this._owned.push(e),e}finish(){for(let[e,t]of this._batches)for(let[n,r]of t){let t=dt(r,!1);r.forEach(e=>e.dispose());let i=new z(t,n);i.frustumCulled=!1,e.add(i),this._owned.push(t)}this._batches.clear();let e=new Set;return this.root.traverse(t=>{t.material&&e.add(t.material)}),this._owned.push(...e),this}dispose(){for(let e of this._owned)e.dispose();this._owned.length=0,this.root.removeFromParent()}};function cu(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}function lu(e){let t=new Ke(e);return t.colorSpace=rt,t.anisotropy=4,t}function uu(e,t,n=`#c9d5ea`){let r=cu(256,96),i=r.getContext(`2d`);if(i.fillStyle=n,i.globalAlpha=.85,i.save(),i.translate(44,48),i.scale(3.6,3.6),e===`fox`){i.beginPath();for(let[e,t]of[[-9,-9],[-4,-4],[4,-4],[9,-9],[8,1],[0,9],[-8,1]])i.lineTo(e,t);i.fill(),i.globalCompositeOperation=`destination-out`,i.globalAlpha=1;for(let e of[-1,1])i.beginPath(),i.moveTo(5*e,0),i.lineTo(1.5*e,2),i.lineTo(4.5*e,2.6),i.fill()}else{let e=(e,t,n,r)=>{i.beginPath(),i.ellipse(e,t,n,r,0,0,7),i.fill()};e(0,3,5,4),e(-6,-2,2,2.2),e(-2.3,-5,2,2.3),e(2.3,-5,2,2.3),e(6,-2,2,2.2)}return i.restore(),i.font=`700 34px Helvetica, Arial, sans-serif`,i.textBaseline=`middle`,i.fillStyle=n,i.globalAlpha=.75,i.fillText(t,96,t?40:50),t&&(i.globalAlpha=.55,i.font=`600 19px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif`,i.fillText(`月狐重工`,97,72)),lu(r)}var du=class{constructor(e,{holo:t=!1}={}){this.c=cu(256,128),this.tex=lu(this.c),this.color=e,this.holo=t,this._last=``}set(e,t,n=null){let r=n===null?-1:Math.floor(n*12),i=`${e}/${t}/${r}/${this.color}`;if(i===this._last)return;this._last=i;let a=this.c.getContext(`2d`),o=e<=t*.25&&r<0?`#ff4b3a`:this.color;a.clearRect(0,0,256,128),this.holo||(a.fillStyle=`#02090e`,a.fillRect(0,0,256,128),a.globalAlpha=.16,a.fillStyle=o,a.fillRect(0,0,256,128),a.globalAlpha=1),a.shadowColor=o,a.shadowBlur=14,a.fillStyle=o,a.textAlign=`center`,a.textBaseline=`middle`,a.font=`700 84px Menlo, Consolas, monospace`,a.fillText(r>=0?`··`:String(e).padStart(2,`0`),128,54),a.shadowBlur=0;let s=r>=0?r/12:Math.min(1,e/t);for(let e=0;e<12;e++)a.globalAlpha=e<Math.round(s*12)?1:.2,a.fillRect(17+e*19,104,14,12);a.globalAlpha=1,this.tex.needsUpdate=!0}dispose(){this.tex.dispose()}};function fu(){let e=cu(128,128),t=e.getContext(`2d`);t.translate(64,64);let n=t.createRadialGradient(0,0,0,0,0,62);n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.2,`rgba(255,255,255,.75)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n;for(let e=0;e<6;e++)t.rotate(Math.PI/3),t.beginPath(),t.moveTo(0,-9),t.lineTo(e%2?62:44,0),t.lineTo(0,9),t.fill();return t.beginPath(),t.arc(0,0,26,0,7),t.fill(),lu(e)}var pu=e=>e*e*(3-2*e),mu=(e,t,n)=>pu(Math.min(1,Math.max(0,(e-t)/(n-t)))),hu=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),gu=class{constructor(e,t){this.model=t,this.camera=e,this._k=1,this.pose=new T,this.pose.add(t.kit.root),t.kit.root.scale.setScalar(t.scale),t.kit.root.rotation.y=Math.PI/2,e.add(this.pose),this.muzzle=new f,t.muzzleParent.add(this.muzzle),this.muzzle.position.copy(t.muzzle),this.light=new it(t.flashColor,0,3),this.flashTex=fu(),this.flashes=[0,Math.PI/2].map(e=>{let n=new z(new ie(150,110),ru(this.flashTex,{additive:!0}));return n.material.color.set(t.flashColor),n.rotation.set(e,0,0),n.visible=!1,this.muzzle.add(n),n});let n=new z(new ie(110,110),this.flashes[0].material);n.rotation.y=Math.PI/2,n.visible=!1,this.muzzle.add(n),this.flashes.push(n),this.pose.add(this.light),this.light.position.set(t.hip.x,t.hip.y,-.75),this._kick=0,this._kickV=0,this._rise=0,this._flash=0,this._sprint=0,this._draw=1,this._bob=0,this._bobAmt=0,this._lastYaw=null,this._lagX=0,this._time=0,this.update(0,{ads:0,ammo:0,mag:1})}fire(){this._kickV+=this.model.kick??3.2,this._rise=Math.min(1,this._rise+.5),this._flash=1;let e=.75+Math.random()*.5;this.flashes.forEach(t=>{t.scale.setScalar(e)}),this.flashes[2].rotation.x=Math.random()*Math.PI,this.model.fire?.()}muzzleWorld(e=new R){return this.camera.worldToLocal(this.muzzle.getWorldPosition(e)),e.x*=this._k,e.y*=this._k,this.camera.localToWorld(e)}update(e,t){let n=this.model,r=pu(t.ads??0);this._time+=e,this._k=$l(this.camera.fov),this._sprint=hu(this._sprint,+!!t.sprinting,10,e),this._draw=hu(this._draw,0,9,e),this._rise=hu(this._rise,0,14,e),this._flash=Math.max(0,this._flash-e/.05);let i=Math.max(1,Math.ceil(e/.008)),a=e/i;for(let e=0;e<i;e++)this._kickV+=(-620*this._kick-38*this._kickV)*a,this._kick+=this._kickV*a;let o=this._kick*(1-r*.45),s=t.onGround===!1?0:Math.min(1,(t.speed??0)/8);this._bobAmt=hu(this._bobAmt,s,8,e),this._bob+=e*(t.sprinting?12:8.5);let c=t.reducedMotion?.25:1,l=this._bobAmt*c*(1-r*.88),u=Math.cos(this._bob)*.0065*l*(1+this._sprint),d=-Math.abs(Math.sin(this._bob))*.007*l*(1+this._sprint);if(t.yaw!==void 0){let n=this._lastYaw===null?0:t.yaw-this._lastYaw;n=Math.atan2(Math.sin(n),Math.cos(n)),this._lastYaw=t.yaw,this._lagX=hu(this._lagX,Math.max(-.03,Math.min(.03,(e?n/e:0)*.006)),12,e)*c}let f=Math.sin(this._time*1.5)*.0014*(1-r*.8)*c,p=t.reloading?t.reload??0:0,m=t.reloading?mu(p,0,.16)*(1-mu(p,.84,1)):0,h=this.pose,g=this._sprint*(1-r),_=pu(this._draw);h.position.lerpVectors(n.hip,n.ads,r),h.position.x+=u+this._lagX*(1-r*.8)-m*.035-g*.05,h.position.y+=d+f-_*.22-g*.035+m*.02,h.position.z+=o+_*.05,h.rotation.set((n.pitch??.05)*(1-r)+this._rise*.028*(1-r*.7)-_*.7-g*.2+m*.16,(n.yaw??.13)*(1-r)+g*.62+this._lagX*1.6,g*.16-m*.42),n.reload(t.reloading?p:-1,!!t.tactical),n.tick(e,t,this),n.fullScope&&(n.kit.root.visible=(t.ads??0)<=.85);let v=this._flash>0;for(let e of this.flashes)e.visible=v,e.material.opacity=this._flash;this.light.intensity=this._flash*1.1}dispose(){this.model.kit.dispose(),this.flashes.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),this.flashTex.dispose(),this.light.dispose(),this.pose.removeFromParent()}};function _u(){return{glove:tu(2303534,{rough:.8,metalness:.05,env:.6,finish:`cloth`}),armour:tu(4015704,{rough:.55,metalness:.6}),fur:tu(11817754,{rough:.95,metalness:0,env:.5}),furTip:tu(13208149,{rough:.95,metalness:0,env:.5}),sleeve:tu(1911367,{rough:.7,metalness:.15,env:.7,finish:`cloth`})}}function vu(e,t,n,r,i){let a=e=>n.map((t,n)=>t+(r[n]-t)*e);e.pipe([n,a(.12)],25,t.glove,{group:i,round:14});let o=r.map((e,t)=>e-n[t]),s=Math.hypot(...o),c=o.map(e=>e/s),l=Math.abs(c[1])>.9?[1,0,0]:[0,1,0],u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],d=u(c,l),f=Math.hypot(...d);d=d.map(e=>e/f);let p=u(c,d);e.pipe([a(.1),a(.155),a(.21)],30,t.fur,{group:i,round:18,seg:8,r2:33});for(let n=0;n<3;n++)for(let r=0;r<30;r++){let o=(r+n/3)/30*Math.PI*2,s=Math.cos(o),l=Math.sin(o),u=a(.2-n*.045),f=32-n*1.5,m=11+(r*7+n*3)%5*1.5,h=(e,t)=>u.map((n,r)=>n+(d[r]*s+p[r]*l)*e-c[r]*t);e.pipe([h(f-3,-6),h(f+2.5,3),h(f+1,m)],4.6,n===2?t.furTip:t.fur,{group:i,seg:4,round:5,r2:.5,caps:!1})}e.pipe([a(.2),a(.6),r],31,t.sleeve,{group:i,round:16,r2:44});let m=e=>a(e).map((e,t)=>e+(t===1?-22:t===2?-Math.sign(r[2]||1)*10:0));e.pipe([m(.32),m(.5),m(.72)],17,t.armour,{group:i,round:10,r2:20})}function yu(e,t,{x:n,y:r,halfW:i=18,lean:a=18,group:o,trigger:s=[54,-6]}){let c={group:o,round:10,seg:14},l=i;e.pipe([[n-14,r+6,l+5],[n-20,r+34,l+5],[n-26,r+62,l+2]],17,t.glove,{...c}),e.pipe([[n-26,r+4,2],[n-33,r+34,4],[n-38,r+64,6]],18,t.glove,{...c}),e.plate([[n-30,r+2],[n-2,r-4],[n-6,r+46],[n-38,r+52]],8,t.armour,{z:l+22,bevel:3,group:o});for(let i=0;i<3;i++){let s=r+26+i*20,u=n-a/3.6*i;e.pipe([[u-2,s,l+10],[u+24,s-2,l+6],[u+34,s-2,0],[u+24,s,-l-6],[u+2,s+2,-l-10]],10.5-i*.6,t.glove,{...c,seg:20}),e.ball(u+29,s-2,l+2,9,t.armour,{group:o,sx:.9,sy:.9})}s?e.pipe([[n-2,r+6,l+12],[n+24,r+2,l+10],[n+s[0]-6,r+12+s[1],l-2],[n+s[0],r+14+s[1],0]],9,t.glove,{...c,r2:8}):e.pipe([[n-2,r+6,l+10],[n+24,r+5,l+6],[n+35,r+5,0],[n+24,r+6,-l-6],[n+2,r+8,-l-10]],10.5,t.glove,{...c,seg:20}),e.pipe([[n-34,r+10,-2],[n-26,r-2,-l-8],[n-2,r-4,-l-11],[n+22,r-2,-l-9]],10.5,t.glove,{...c,r2:9}),e.ball(n-24,r-4,-l-10,9.5,t.armour,{group:o,sy:.8}),vu(e,t,[n-54,r+66,22],[n-250,r+250,120],o)}function bu(e,t,{x:n,y:r,halfW:i=22,group:a}){let o={group:a,round:10,seg:14},s=i;e.pipe([[n-34,r+14,-8],[n,r+13,-2],[n+34,r+11,0]],17,t.glove,{...o}),e.pipe([[n-34,r+20,-20],[n+24,r+16,-18]],15,t.glove,{...o});for(let i=0;i<4;i++){let c=n-30+i*22;e.pipe([[c,r+14,-4],[c+2,r+12,s+2],[c+3,r-10,s+11],[c+1,r-32,s+6]],10.5-Math.abs(i-1.5)*.6,t.glove,{...o,seg:18}),e.ball(c+2,r+6,s+9,9,t.armour,{group:a})}e.pipe([[n-36,r+14,-24],[n-22,r-2,-s-10],[n+4,r-20,-s-8],[n+24,r-26,-s-5]],11.5,t.glove,{...o,r2:9.5}),e.ball(n-14,r-8,-s-12,10,t.armour,{group:a,sy:.85}),e.plate([[n-44,r+4],[n+10,r+8],[n+6,r+30],[n-40,r+32]],7,t.armour,{z:-s-13,bevel:3,group:a}),vu(e,t,[n-62,r+34,-26],[n-300,r+190,-190],a)}function xu(e,t,n){let r=([e,t,n=0])=>[e,t,-n];yu({pipe:(t,n,i,a)=>e.pipe(t.map(r),n,i,a),ball:(t,n,r,i,a,o)=>e.ball(t,n,-r,i,a,o),plate:(t,n,r,i)=>e.plate(t,n,r,{...i,z:-(i.z??0)})},t,{trigger:null,...n})}var Su=2073343,Cu=14723646,wu=.00108;function Tu(){let e=new su,t=tu(3554893,{rough:.5}),n=tu(1514275,{rough:.58}),r=tu(5002857,{rough:.48}),i=tu(4147028,{rough:.42,metalness:.9}),a=tu(1316379,{rough:.85,metalness:.05,env:.6,finish:`rubber`}),o=tu(7108234,{rough:.4,metalness:.9}),s=tu(329224,{rough:1,metalness:0,env:.1}),c=nu(Su,2.2),l=nu(Su,2.2);e.plate([[40,128],[78,118],[196,126],[196,150],[112,158],[98,222],[56,226],[36,206]],30,n,{bevel:5,holes:[[[74,150],[104,148],[92,204],[62,208]]]}),e.plate([[28,124],[46,122],[50,228],[32,230]],34,a,{bevel:4}),e.plate([[84,112],[176,118],[176,130],[84,126]],24,a,{bevel:4}),e.plate([[186,112],[214,98],[438,98],[456,112],[456,168],[436,186],[256,186],[230,172],[190,166]],40,t,{bevel:6}),e.plate([[236,172],[250,150],[330,150],[344,138],[448,138],[448,166],[433,180],[258,180]],46,r,{bevel:2}),e.plate([[196,114],[216,102],[326,102],[326,120],[214,120],[214,150],[196,150]],45,n,{bevel:2}),e.bolts([[206,118],[426,172],[270,172],[438,146]],23,o),e.box(214,92,228,6,22,n);for(let t=0;t<20;t++)e.box(217+t*11.2,87,6.5,6,24,n);for(let t of[-1,1])e.plate([[348,106],[424,106],[424,124],[358,124]],4,s,{z:t*20.5,bevel:0});let u=e.group();e.box(362,109,52,12,46,i,{group:u}),e.box(366,112,22,4,47.5,c,{group:u}),e.box(398,111,12,7,64,o,{group:u});let d=Array.from({length:7},(e,t)=>{let n=474+t*18;return[[n,122],[n+10,122],[n+4,156],[n-6,156]]}),f=[[440,106],[596,110],[616,124],[612,158],[590,172],[452,176]];for(let t of[-1,1])e.plate(f,7,r,{z:t*19,bevel:2,holes:d});e.plate([[440,106],[596,110],[616,124],[616,130],[594,117],[440,113]],34,n,{bevel:2}),e.plate([[446,165],[590,162],[612,150],[612,158],[590,172],[452,176]],34,n,{bevel:2}),e.box(444,112,5,56,33,n),e.tube(448,139,160,8,i);for(let t=0;t<12;t++)e.ring(462+t*12,139,11.5,3,l);e.bolts([[449,118],[602,130],[449,166],[598,156]],23,o),e.box(452,104,138,4,18,n);let m=e.group();e.tube(540,144,136,7.5,i,{group:m}),e.tube(618,144,12,11,n,{group:m});let h=(t,n,r,i)=>{for(let a=0;a<r;a++)e.box(n+a*i,136,6,17,32,s,{group:t})},g=e.group(m),_=e.group(m),v=e.group(m);e.plate([[668,130],[716,130],[720,134],[720,154],[716,158],[668,158]],28,n,{bevel:4,group:g}),h(g,680,3,13),e.tube(664,144,60,19,n,{group:_}),e.ring(672,144,18,3,o,{group:_}),e.ring(716,144,18,3,c,{group:_}),e.plate([[664,131],[752,131],[758,136],[758,152],[752,157],[664,157]],27,n,{bevel:4,group:v}),h(v,676,5,15),e.box(664,128,92,3,8,o,{group:v}),e.tube(719,144,2.5,6,s,{group:m});for(let t of[-1,1])e.plate([[228,88],[232,62],[248,50],[300,50],[306,88]],4,n,{z:t*19,bevel:1});e.box(246,47,56,5,42,n),e.box(228,84,78,5,42,n);for(let t of[-1,1])e.box(299,56,4,22,1.5,c,{z:t*16.5});e.bolts([[266,78]],21.5,o,{r:4}),e.plate([[262,182],[308,182],[291,232],[284,274],[234,268],[256,214]],32,a,{bevel:7,round:2}),e.pipe([[312,184],[312,210],[320,215],[350,215],[366,203],[368,184]],3.2,n,{caps:!1});let y=e.group(e.root,[336,186]);e.pipe([[334,184],[330,196],[337,207]],3,o,{group:y});let b=e.group();e.plate([[378,172],[432,172],[446,270],[396,282],[384,240]],26,n,{bevel:4,group:b});for(let t=0;t<3;t++)e.plate([[385,204+t*20],[436,192+t*20],[437,196+t*20],[386,208+t*20]],28.5,s,{bevel:0,group:b});e.box(402,258,28,5,28.5,c,{group:b,rot:.2});let S=e.group(b),C=e.group(b);e.plate([[394,276],[450,264],[454,282],[398,294]],31,o,{bevel:3,group:S}),e.pipe([[404,288],[412,308],[442,302],[446,280]],4,a,{group:S});{let t=new p(44,44,46,28);t.rotateX(Math.PI/2),t.translate(418,-110,0),e.add(t,n,C);for(let t of[-1,1]){let n=new x(30,3,8,30);n.translate(418,-110,t*23.5),e.add(n,c,C)}}let w=e.group(),T=e.group();e.plate([[570,168],[598,166],[594,230],[588,238],[574,238],[568,230]],24,a,{bevel:6,round:2,group:w}),e.plate([[546,170],[604,164],[606,176],[580,206],[566,206]],22,a,{bevel:5,group:T});let E=_u(),D=e.group(),O=e.group();yu(e,E,{x:280,y:186,group:O}),bu(e,E,{x:506,y:172,group:D});let ee=new du(`#39b6ff`);e.own(ee);let k=ru(ee.tex),te=ru(e.own(uu(`fox`,`MR-01`)));for(let t of[-1,1])e.box(254,122,60,34,3,s,{z:t*22}),e.picture(k,52,26,{x:284,y:139,z:t*24.5,side:t}),e.picture(te,64,24,{x:396,y:154,z:t*24,side:t});e.plate([[190,112],[222,78],[228,82],[200,114]],40,n,{bevel:2});let ne=e.picture(k,34,22,{x:204,y:93,z:0});ne.rotation.order=`YXZ`,ne.rotation.set(-.82,-Math.PI/2,0),e.finish();let re={steel:t.color.clone(),light:r.color.clone(),trim:o.color.clone()},A=0;return{kit:e,scale:wu,hands:[D,O],hip:new R(.165,-.158,-.06),ads:new R(0,-83*wu,-.08),muzzle:new R(728,6,0),muzzleParent:m,flashColor:5814527,kick:2.6,display:ee,parts:{barrel:m,bolt:u,mag:b,left:D,drum:C,quick:S,steady:w,fast:T,damper:_,brake:g,longBrake:v,trigger:y},fire(){u.userData.v=1,A=Math.min(1,A+.14)},reload(e,t){let n=e<0?0:mu(e,.14,.34)*(1-mu(e,.5,.7)),r=e<0?0:mu(e,.02,.16)*(1-mu(e,t?.76:.92,t?.92:1)),i=e<0||t?0:mu(e,.74,.82);b.position.set(-60*n,-250*n,-50*n),b.rotation.z=-.5*n,D.position.set(-92*r-60*n-18*i,-96*r*(1-i)-250*n+26*i,-50*n-12*i);let a=e<0||t?0:mu(e,.82,.88)*(1-mu(e,.9,.93));u.userData.pull=a,D.position.x-=34*a},tick(e,t){u.userData.v=Math.max(0,(u.userData.v??0)-e/.07),u.position.x=-34*Math.max(u.userData.v,u.userData.pull??0,!t.reloading&&t.ammo===0?.8:0),y.rotation.z=t.firing?-.28:0,A=Math.max(0,A-e*.9),l.emissiveIntensity=(1.2+A*3)*(t.ammo>0?1:.25),ee.set(t.ammo,t.mag,t.reloading?t.reload:null)},setAttachments(e){m.position.x=e.barrel===`long_barrel`?44:e.barrel===`short_barrel`?-38:0,_.visible=e.muzzle===`recoil_damper`,v.visible=e.muzzle===`long_brake`,g.visible=!_.visible&&!v.visible,this.muzzleX=v.visible?764:728,w.visible=e.grip===`steady_grip`,T.visible=e.grip===`quick_grip`,S.visible=e.mag===`quick_mag`,C.visible=e.mag===`drum_mag`},skin:null,mastered:!1,setMastered(e){this.mastered=e,this.paint()},applySkin(e){this.skin=e?.tier===`Common`?null:e,this.paint()},paint(){let e=new B(this.skin?.body??0);r.color.copy(re.light),t.color.copy(re.steel),this.skin&&(r.color.lerp(e,.7),t.color.lerp(e,.35)),o.color.set(this.mastered?Cu:re.trim),i.color.set(this.mastered?Cu:4147028),te.color.set(this.mastered?16764778:16777215);let n=this.skin?.emissive??Su;c.emissive.set(n),l.emissive.set(n),ee.color=this.skin?`#${new B(n).getHexString()}`:`#39b6ff`}}}var Eu=30,Du=25,Ou=50,ku=650,Au=6e4/ku,ju=1.8,Mu=.4,Nu=[[0,0],[.004,0],[.005,.001],[.006,-.001],[.006,.002],[.007,-.002],[.007,.003],[.007,-.003],[.008,.002],[.008,.004],[.008,-.004],[.007,.003],[.007,-.003],[.007,.005],[.007,-.005],[.006,.004],[.006,-.004],[.006,.003],[.005,-.003],[.005,.005],[.005,-.005],[.005,.004],[.005,-.004],[.004,.003],[.004,-.003],[.004,.005],[.004,-.005],[.003,.003],[.003,-.003],[.003,0]],Pu=class{static info={damage:Du,rpm:ku,mag:Eu};constructor(e,t,n,r){this.camera=e,this.pitchObj=t,this.rootObj=n,this.hitObjects=r,this.ammo=Eu,this.magSize=Eu,this.reloading=!1,this._reloadTimer=0,this._lastFireMs=0,this._shotsFired=0,this._timeSinceFire=999,this._recoilPitch=0,this._recoilYaw=0,this.adsZoom=.77,this._raycaster=new Lt,this._raycaster.layers.enable(1),this._raycaster.far=400,this.view=new gu(e,Tu())}get energyColor(){return 35071}dispose(){this.view.dispose()}tryFire(){let e=performance.now();if(e-this._lastFireMs<Au||this.reloading)return null;if(this.ammo<=0)return this._startReload(),null;this._lastFireMs=e,this._timeSinceFire=0,this.ammo--;let[t,n]=Nu[Math.min(this._shotsFired,Nu.length-1)];return this._shotsFired++,this.pitchObj.rotation.x-=t,this.rootObj.rotation.y+=n,this._recoilPitch+=t,this._recoilYaw+=n,this.view.fire(),this._doRaycast()}startReload(){this._startReload()}get reloadProgress(){return this.reloading?1-this._reloadTimer/ju:0}_doRaycast(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._raycaster.intersectObjects(this.hitObjects,!1).filter(e=>e.object.visible).filter(e=>!Rl(e.object.userData.dummy));if(e.length===0)return{hit:!1};let{object:t,point:n}=e[0],r=t.userData.dummy??null,i=t.userData.isHead===!0;return r?{hit:!0,isHeadshot:i,point:n,dummy:r,killed:r.takeDamage(i?Ou:Du,i)}:{hit:!0,isHeadshot:!1,point:n,dummy:null}}_startReload(){this.reloading||this.ammo===this.magSize||(this.reloading=!0,this._reloadTimer=ju,this._shotsFired=0)}update(e){if(this.reloading&&(this._reloadTimer-=e,this._reloadTimer<=0&&(this.ammo=this.magSize,this.reloading=!1)),this._timeSinceFire+=e,this._timeSinceFire>Mu&&this._shotsFired>0&&(this._shotsFired=0),this._timeSinceFire>.08){let t=1-Math.exp(-20*e),n=this._recoilPitch*t;this.pitchObj.rotation.x+=n,this._recoilPitch-=n,Math.abs(this._recoilPitch)<5e-5&&(this.pitchObj.rotation.x+=this._recoilPitch,this._recoilPitch=0);let r=this._recoilYaw*t;this.rootObj.rotation.y-=r,this._recoilYaw-=r,Math.abs(this._recoilYaw)<5e-5&&(this.rootObj.rotation.y-=this._recoilYaw,this._recoilYaw=0)}}},Fu=16723919,Iu=2287359,Lu=14723646,Ru=.00106;function zu(){let e=new su,t=tu(6625178,{rough:.5,metalness:.45,finish:`alien`}),n=tu(3542104,{rough:.5,metalness:.45,finish:`alien`}),r=tu(1180959,{rough:.6,metalness:.3,env:.5,finish:`alien`}),i=tu(8872137,{rough:.36,metalness:.9}),a=nu(Fu,1.3),o=nu(Iu,1.1),s=nu(Fu,1.5),c=nu(Fu,1.5),l=nu(16766710,1.2),u=e.shell([[150,148,158,3],[176,112,182,24],[226,88,189,34],[296,75,166,38],[360,72,134,36],[440,83,111,24],[520,114,118,2]],t);e.shell([[206,185,191,3],[262,178,209,22],[340,177,217,29],[420,182,214,25],[482,181,200,14],[520,177,180,2]],n),e.pipe([[58,204],[82,156],[126,124],[196,116]],21,t,{squash:.62,round:16,r2:13});for(let t of[-1,1])e.pipe([[60,196,t*13.4],[84,152,t*12.6],[146,120,t*10]],1.8,a);e.inlay([[176,146],[212,112],[262,98],[330,92]],u,2.4,o),e.inlay([[262,90],[246,122],[254,168]],u,1.6,r),e.inlay([[350,82],[328,106],[336,136]],u,1.6,r),e.plate([[214,92],[250,74],[400,66],[424,76],[400,80],[252,90]],14,r,{bevel:3});for(let t=0;t<5;t++)e.box(272+t*24,66-t*.8,12,5,8,i);let d=[[306,152],[330,132],[448,130],[474,150],[448,170],[330,172]];for(let t of[-1,1])e.plate(d,5,i,{z:t*27,bevel:1.5,holes:[[[316,152],[334,138],[444,136],[463,150],[444,164],[334,166]]]});e.plate(d,34,r,{bevel:1});let f=e.group();for(let t of[342,384,426])e.plate([[t-13,140],[t+9,140],[t+15,151],[t+9,162],[t-13,162],[t-7,151]],48,s,{bevel:2,group:f}),e.plate([[t-4,147],[t+5,147],[t+8,151],[t+5,155],[t-4,155],[t-1,151]],51,l,{bevel:.5,group:f});let p=e.group(),m=e.group(p,[480,110]),h=e.group(p,[480,190]),g=e.shell([[466,94,112,4],[500,90,128,15],[560,93,126,16],[630,103,123,12],[690,121,132,6],[728,137,139,1]],t,{group:m}),_=e.shell([[466,188,206,4],[500,172,210,15],[560,176,207,16],[630,178,196,12],[690,168,180,6],[728,161,163,1]],n,{group:h});e.inlay([[514,106],[600,108],[676,124]],g,1.8,o,{group:m}),e.inlay([[514,194],[600,194],[676,178]],_,1.8,a,{group:h}),e.tube(440,150,226,4,c,{group:p}),e.ball(676,150,0,9,l,{group:p});for(let t of[500,552,604])e.ring(t,150,11,2.4,i,{group:p});let v=e.group(p),y=e.group(p);e.ring(640,150,34,5,i,{group:v}),e.ring(654,150,31,2.5,o,{group:v});for(let t of[692,712,732])e.ring(t,150,13-(t-692)*.12,2.6,i,{group:y});e.tube(676,150,60,3,c,{group:y}),e.plate(`M250 190 Q262 244 214 284 Q196 286 186 274 Q214 236 206 186 Z`,32,n,{bevel:8,round:3}),e.pipe([[306,206],[298,226],[266,230],[250,214]],3,i,{caps:!1});let b=e.group(e.root,[278,202]);e.pipe([[276,200],[271,210],[278,220]],2.8,o,{group:b});let x=e.group(),S=e.group();e.plate(`M452 204 Q486 206 490 200 Q486 244 464 262 Q458 236 452 204 Z`,16,n,{bevel:5,round:2,group:x}),e.plate(`M440 208 Q480 206 506 192 Q492 226 462 230 Q448 222 440 208 Z`,14,t,{bevel:4,round:2,group:S});let C=e.group();e.shell([[316,208,216,5],[330,204,234,15],[362,204,238,17],[386,206,230,13],[398,210,218,4]],r,{group:C});for(let t of[-1,1])e.pipe([[332,224,t*15],[360,229,t*16],[384,224,t*12]],2.2,s,{group:C});let w=e.group(C),T=e.group(C);e.pipe([[340,236],[346,252],[372,252],[378,234]],3.4,i,{group:w});for(let t of[-1,1])e.ball(357,226,t*24,17,s,{group:T}),e.ball(357,226,t*18,19,r,{group:T,sz:.7});let E=_u(),D=e.group(),O=e.group();yu(e,E,{x:226,y:196,group:O,trigger:[50,0]}),bu(e,E,{x:430,y:214,halfW:24,group:D});let ee=new du(`#ff7be4`,{holo:!0});e.own(ee);let k=ru(ee.tex,{additive:!0}),te=e.picture(k,64,32,{x:196,y:74,z:-30});te.rotation.order=`YXZ`,te.rotation.set(-.35,-Math.PI/2-.12,0);let ne=ru(e.own(uu(`fox`,``,`#ecd6ff`)));for(let t of[-1,1])e.picture(ne,56,21,{x:238,y:146,z:t*(u(222,146)+2.5),side:t});let re=e.group(e.root,[330,34]);e.ring(330,34,19,1.1,o,{group:re});for(let[t,n]of[[15,6],[47,6]])e.box(329,t,1.5,n,1.5,a,{group:re});for(let t of[-16,16])e.box(329,33.2,1.5,1.5,6,a,{z:t,group:re});e.finish();let A={shell:t.color.clone(),deep:n.color.clone()},ie=0,ae=1;return{kit:e,scale:Ru,hands:[D,O],hip:new R(.175,-.15,-.07),ads:new R(0,-116*Ru,-.08),muzzle:new R(696,0,0),muzzleParent:p,flashColor:16735452,kick:1.9,display:ee,parts:{barrel:p,upper:m,lower:h,cells:f,mag:C,left:D,ring:re,drum:T,quick:w,steady:x,fast:S,damper:v,longBrake:y,trigger:b},fire(){ie=1},reload(e){let t=e>=0,n=t?mu(e,.16,.36)*(1-mu(e,.48,.66)):0,r=t?mu(e,.02,.16)*(1-mu(e,.74,.94)):0;C.position.set(-50*n,-240*n,-60*n),C.rotation.z=-.6*n,D.position.set(-72*r-50*n,-18*r-240*n,-60*n),ae=t?1-mu(e,.04,.16)*(1-mu(e,.66,.9)):1;let i=t?mu(e,.06,.2)*(1-mu(e,.7,.84)):0;m.userData.open=i},tick(e,t,n){ie=Math.max(0,ie-e/.09);let r=(m.userData.open??0)*.16+ie*.045;m.rotation.z=r,h.rotation.z=-r;let i=ae*(t.ammo>0||t.reloading?1:.12),a=1+Math.sin(n._time*6)*.1;s.emissiveIntensity=1.5*i*a+ie*.9,c.emissiveIntensity=1.2*i*a+ie*1.4,l.emissiveIntensity=1.1*i+ie*.6,b.rotation.z=t.firing?-.28:0,re.visible=t.ads>.35,re.scale.setScalar(Math.max(.01,Math.min(1,(t.ads-.35)/.5))),k.opacity=1-.45*t.ads,ee.set(t.ammo,t.mag,t.reloading?t.reload:null)},setAttachments(e){p.position.x=e.barrel===`long_barrel`?34:e.barrel===`short_barrel`?-34:0,v.visible=e.muzzle===`recoil_damper`,y.visible=e.muzzle===`long_brake`,this.muzzleX=y.visible?744:696,x.visible=e.grip===`steady_grip`,S.visible=e.grip===`quick_grip`,w.visible=e.mag===`quick_mag`,T.visible=e.mag===`drum_mag`},skin:null,mastered:!1,setMastered(e){this.mastered=e,this.paint()},applySkin(e){this.skin=e?.tier===`Common`?null:e,this.paint()},paint(){let e=new B(this.skin?.body??0);t.color.copy(A.shell),n.color.copy(A.deep),this.skin&&(t.color.lerp(e,.88),n.color.lerp(e,.88)),i.color.set(this.mastered?Lu:8872137),ne.color.set(this.mastered?16764778:16777215);let r=this.skin?.emissive??Fu;for(let e of[a,s,c])e.emissive.set(r)}}}var Bu=36,Vu=20,Hu=36,Uu=800,Wu=6e4/Uu,Gu=1.8,Ku=class{static info={damage:Vu,rpm:Uu,mag:Bu};constructor(e,t,n,r){this.camera=e,this.pitchObj=t,this.rootObj=n,this.hitObjects=r,this.ammo=Bu,this.magSize=Bu,this.reloading=!1,this._reloadTimer=0,this._lastFireMs=0,this.adsZoom=.77,this._raycaster=new Lt,this._raycaster.layers.enable(1),this._raycaster.far=400,this.view=new gu(e,zu())}get energyColor(){return 16728018}dispose(){this.view.dispose()}tryFire(){let e=performance.now();return e-this._lastFireMs<Wu||this.reloading?null:this.ammo<=0?(this._startReload(),null):(this._lastFireMs=e,this.ammo--,this.view.fire(),this._doRaycast())}startReload(){this._startReload()}get reloadProgress(){return this.reloading?1-this._reloadTimer/Gu:0}_doRaycast(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._raycaster.intersectObjects(this.hitObjects,!1).filter(e=>e.object.visible).filter(e=>!Rl(e.object.userData.dummy));if(e.length===0)return{hit:!1};let{object:t,point:n}=e[0],r=t.userData.dummy??null,i=t.userData.isHead===!0;return r?{hit:!0,isHeadshot:i,point:n,dummy:r,killed:r.takeDamage(i?Hu:Vu,i)}:{hit:!0,isHeadshot:!1,point:n,dummy:null}}_startReload(){this.reloading||this.ammo===this.magSize||(this.reloading=!0,this._reloadTimer=Gu)}update(e){this.reloading&&(this._reloadTimer-=e,this._reloadTimer<=0&&(this.ammo=this.magSize,this.reloading=!1))}},qu=Math.PI/180,Ju=class{constructor(e,t,n,r,i,a){this.camera=e,this.hitObjects=r,this.cfg=i,this.ammo=this.magSize=i.mag,this.reloading=!1,this.adsZoom=i.zoom,this._reloadTimer=0,this._lastFireMs=0,this._triggerHeld=!1,this._pressed=!1,this._raycaster=new Lt,this._raycaster.layers.enable(1),this._raycaster.far=i.range??400,this.view=new gu(e,a)}get energyColor(){return this.cfg.color}get reloadProgress(){return this.reloading?1-this._reloadTimer/this.cfg.reload:0}dispose(){this.view.dispose()}setTrigger(e){e&&!this._triggerHeld&&(this._pressed=!0),e||(this._pressed=!1),this._triggerHeld=e}_ready(){return this.reloading||performance.now()-this._lastFireMs<6e4/this.cfg.rpm?!1:this.ammo>0||(this._startReload(),!1)}_spend(){this._lastFireMs=performance.now(),this._pressed=!1,this.ammo--,this.view.fire()}tryFire(){return!this.cfg.auto&&!this._pressed||!this._ready()?null:(this._spend(),this._shoot())}_shoot(){return this.cfg.pellets?this._pellets():this._ray()}startReload(){this._startReload()}_startReload(){this.reloading||this.ammo>=this.magSize||(this.reloading=!0,this._reloadTimer=this.cfg.reload)}update(e){this.reloading&&(this._reloadTimer-=e,!(this._reloadTimer>0)&&(this.ammo=this.magSize,this.reloading=!1))}_first(){return this._raycaster.intersectObjects(this.hitObjects,!1).find(e=>e.object.visible&&!Rl(e.object.userData.dummy))}_ray(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._first();if(!e)return{hit:!1};let t=e.object.userData.dummy??null,n=!!t&&e.object.userData.isHead===!0,r=t?t.takeDamage(n?this.cfg.head:this.cfg.body,n):!1;return{hit:!0,isHeadshot:n,point:e.point,dummy:t,killed:r}}_pellets(){let{pellets:e,cone:t,body:n,head:r}=this.cfg,i=this._raycaster.ray,a=[],o=new Map;this._raycaster.setFromCamera({x:0,y:0},this.camera);let s=i.direction.clone(),c=new R(1,0,0).transformDirection(this.camera.matrixWorld),l=new R(0,1,0).transformDirection(this.camera.matrixWorld);for(let u=0;u<e;u++){let d=Math.tan(t*qu)*Math.sqrt((u+Math.random()*.6)/e),f=u*2.4+Math.random();i.direction.copy(s).addScaledVector(c,Math.cos(f)*d).addScaledVector(l,Math.sin(f)*d).normalize();let p=this._first();if(!p){a.push({hit:!1,point:i.at(this._raycaster.far,new R)});continue}let m=p.object.userData.dummy??null,h=!!m&&p.object.userData.isHead===!0;if(a.push({hit:!0,isHeadshot:h,point:p.point,dummy:m}),!m)continue;let g=o.get(m)??{hit:!0,dummy:m,point:p.point,damage:0,count:0,heads:0};g.damage+=h?r:n,g.count++,g.heads+=+!!h,o.set(m,g)}let u=[...o.values()].map(e=>{let t=e.heads*2>=e.count;return{hit:!0,dummy:e.dummy,point:e.point,isHeadshot:t,killed:e.dummy.takeDamage(e.damage,t)}});return{...u[0]??a.find(e=>e.hit)??{hit:!1},bolts:a,hits:u}}},Yu=e=>({damage:e.body*(e.pellets??1),rpm:e.rpm,mag:e.mag}),Xu=14723646,Zu=e=>`#${new B(e).getHexString()}`;function Qu(e,{body:t=3554893,panel:n=5002857,rough:r=.5}={}){return{accent:e,steel:tu(t,{rough:r}),light:tu(n,{rough:r-.02}),dark:tu(1514275,{rough:.58}),bore:tu(4147028,{rough:.42,metalness:.9}),rubber:tu(1316379,{rough:.85,metalness:.05,env:.6,finish:`rubber`}),trim:tu(7108234,{rough:.4,metalness:.9}),black:tu(329224,{rough:1,metalness:0,env:.1}),glow:nu(e,2.2),coil:nu(e,2.2)}}function $u(e,t){return{accent:e,alien:!0,steel:tu(3542104,{rough:.5,metalness:.45,finish:`alien`}),light:tu(6625178,{rough:.5,metalness:.45,finish:`alien`}),dark:tu(1180959,{rough:.6,metalness:.3,env:.5,finish:`alien`}),trim:tu(8872137,{rough:.36,metalness:.9}),black:tu(459277,{rough:1,metalness:0,env:.1}),glow:nu(e,1.3),coil:nu(e,1.5),second:nu(t,1.1)}}function ed(e,t,n,r,{h:i=92,w:a=46,lean:o=24,width:s=32}={}){e.plate([[n,r],[n+a,r],[n+a-4-o*.55,r+i*.55],[n+a-o,r+i],[n-o-4,r+i-6],[n-6,r+i*.35]],s,t.rubber,{bevel:7,round:2})}function td(e,t,n,r,i=58,a=32){e.pipe([[n,r],[n,r+a-7],[n+9,r+a],[n+i-16,r+a],[n+i-1,r+a-13],[n+i,r]],3.2,t.dark,{caps:!1});let o=e.group(e.root,[n+25,r+2]);return e.pipe([[n+23,r],[n+19,r+12],[n+26,r+23]],3,t.trim,{group:o}),o}function nd(e,t,n,r,i){e.box(n,r,i,6,22,t.dark);for(let a=0;a<Math.floor(i/11.2);a++)e.box(n+3+a*11.2,r-5,6.5,6,24,t.dark)}function rd(e,t,n,r){for(let i of[-1,1])e.plate([[n,r],[n+4,r-26],[n+20,r-38],[n+72,r-38],[n+78,r]],4,t.dark,{z:i*19,bevel:1});e.box(n+18,r-41,56,5,42,t.dark),e.box(n,r-4,78,5,42,t.dark);for(let i of[-1,1])e.box(n+71,r-32,4,22,1.5,t.glow,{z:i*16.5});e.bolts([[n+38,r-10]],21.5,t.trim,{r:4})}function id(e,t,n,r,i,a,o){e.tube(n,r,i*.2,a*.86,t.dark,{group:o}),e.tube(n+i*.2,r,i*.1,a*.86,t.dark,{r2:a*.6,group:o}),e.tube(n+i*.3,r,i*.4,a*.6,t.dark,{group:o}),e.tube(n+i*.7,r,i*.1,a*.6,t.dark,{r2:a,group:o}),e.tube(n+i*.8,r,i*.2,a,t.dark,{group:o}),e.ring(n+i,r,a*.9,a*.12,t.trim,{group:o}),e.tube(n+i-3,r,4,a*.8,t.glow,{group:o}),e.ring(n+2,r,a*.78,a*.12,t.trim,{group:o}),e.tube(n-1,r,3,a*.7,t.black,{group:o}),e.plate([[n+i*.42,r-a*1.2],[n+i*.56,r-a*1.2],[n+i*.56,r],[n+i*.42,r]],a*.7,t.steel,{group:o}),e.box(n+i*.45,r-5,i*.08,10,a*2.2,t.trim,{group:o}),e.plate([[n+i*.3,r+a*.4],[n+i*.7,r+a*.4],[n+i*.66,r+a+13],[n+i*.34,r+a+13]],16,t.dark,{group:o})}function ad(e,t,n,r,i,a=14,o=null){let s=o??e.group(n),c=e.group(n),l=e.group(n),u=(n,r,o,s)=>{for(let c=0;c<o;c++)e.box(r+c*s,i-a*.55,6,a*1.2,a*2.25,t.black,{group:n})};return o||(e.plate([[r,i-a],[r+48,i-a],[r+52,i-a+4],[r+52,i+a-4],[r+48,i+a],[r,i+a]],a*2,t.dark,{bevel:4,group:s}),u(s,r+12,3,13),e.tube(r+51,i,2.5,a*.45,t.black,{group:n})),e.tube(r-4,i,60,a+5,t.dark,{group:c}),e.ring(r+4,i,a+4,3,t.trim,{group:c}),e.ring(r+48,i,a+4,3,t.glow,{group:c}),e.plate([[r-4,i-a+1],[r+84,i-a+1],[r+90,i-a+6],[r+90,i+a-6],[r+84,i+a-1],[r-4,i+a-1]],a*1.9,t.dark,{bevel:4,group:l}),u(l,r+8,5,15),e.box(r-4,i-a-2,92,3,8,t.trim,{group:l}),{brake:s,damper:c,longBrake:l}}function od(e,t,n,r){let i=e.group(),a=e.group();return t.alien?(e.plate(`M${n-20} ${r} Q${n+14} ${r+2} ${n+18} ${r-4} Q${n+14} ${r+40} ${n-8} ${r+58} Q${n-14} ${r+32} ${n-20} ${r} Z`,16,t.steel,{bevel:5,round:2,group:i}),e.plate(`M${n-32} ${r} Q${n+8} ${r-2} ${n+34} ${r-8} Q${n+20} ${r+18} ${n-10} ${r+22} Q${n-24} ${r+14} ${n-32} ${r} Z`,14,t.light,{bevel:4,round:2,group:a})):(e.plate([[n-14,r],[n+14,r-2],[n+10,r+62],[n+4,r+70],[n-10,r+70],[n-16,r+62]],24,t.rubber,{bevel:6,round:2,group:i}),e.plate([[n-38,r+2],[n+20,r-4],[n+22,r+8],[n-4,r+38],[n-18,r+38]],22,t.rubber,{bevel:5,group:a})),{steady:i,fast:a}}function sd(e,t,n,r,i,a=28,o=42){let s=e.group(n),c=e.group(n);e.box(r-a,i-8,a*2,16,31,t.trim,{group:s}),e.pipe([[r-a*.6,i+4],[r-a*.5,i+24],[r+a*.5,i+24],[r+a*.6,i+4]],4,t.rubber,{group:s}),e.disc(r,i-10,o,46,t.dark,{group:c});for(let n of[-1,1])e.hoop(r,i-10,o*.68,3,t.glow,{z:n*23.5,group:c});return{quick:s,drum:c}}function cd(e,t,n,{x:r,y:i,w:a=52,h:o=26,z:s,rear:c,rearW:l=40,mark:u,text:d,mx:f,my:p,mz:m=s,mw:h=64}){e.own(n);let g=ru(n.tex),_=ru(e.own(uu(u,d,t.ink??`#c9d5ea`)));for(let n of[-1,1])e.box(r-a/2-4,i-o/2-4,a+8,o+8,3,t.black,{z:n*s}),e.picture(g,a,o,{x:r,y:i,z:n*(s+2.5),side:n}),e.picture(_,h,h*.375,{x:f,y:p,z:n*(m+2),side:n});if(c){let[n,r]=c;e.plate([[n-14,r+19],[n+18,r-15],[n+24,r-11],[n-4,r+21]],l,t.dark,{bevel:2});let i=e.picture(g,l-6,(l-6)*.62,{x:n,y:r});i.rotation.order=`YXZ`,i.rotation.set(-.82,-Math.PI/2,0)}return _}function ld(e,t,n,{x:r,y:i,z:a=-34,mark:o,mx:s,my:c,mz:l,ring:[u,d]}){e.own(n);let f=ru(n.tex,{additive:!0}),p=e.picture(f,64,32,{x:r,y:i,z:a});p.rotation.order=`YXZ`,p.rotation.set(-.35,-Math.PI/2-.12,0);let m=ru(e.own(uu(o,``,`#ecd6ff`)));for(let t of[-1,1])e.picture(m,56,21,{x:s+16*t*t,y:c,z:t*l,side:t});let h=e.group(e.root,[u,d]);e.ring(u,d,19,1.1,t.second,{group:h});for(let n of[-19,13])e.box(u-1,d+n,1.5,6,1.5,t.glow,{group:h});for(let n of[-16,16])e.box(u-1,d-.8,1.5,1.5,6,t.glow,{z:n,group:h});return{holo:f,print:m,ring:h}}var ud=(e,t)=>({out:e<0?0:mu(e,.14,.34)*(1-mu(e,.5,.7)),reach:e<0?0:mu(e,.02,.16)*(1-mu(e,t?.92:.76,t?1:.92))}),dd=(e,t,n)=>(r,i,a)=>{let o=i?.94:.8,s=r*e/o,c=s%1,l=r>=0&&s<e,u=l?mu(c,0,.45)*(1-mu(c,.5,.85)):0,d=r<0?0:mu(r,0,.1)*(1-mu(r,o-.04,o+.05));return a.set(t[0]*d,t[1]*d-120*d*(1-u),-14*d),n.visible=l&&c<.5,n.position.copy(a),r<0||i?0:mu(r,.86,.91)*(1-mu(r,.92,.97))};function fd(e,t,n){e.finish();let r=n.parts,i={steel:t.steel.color.clone(),light:t.light.color.clone(),trim:t.trim.color.clone(),bore:t.bore?.color.clone()},[a,o,s,c]=n.away??[-60,-250,-50,-.5],l=0,u=0,d=0;return{kit:e,scale:n.scale??.00108,hands:[r.left,r.right],parts:r,display:n.display,fullScope:n.fullScope,hip:new R(...n.hip),ads:new R(0,-(150-n.sight)*(n.scale??.00108),n.adsZ??-.08),muzzle:new R(n.muzzle[0],150-n.muzzle[1],0),muzzleParent:r.barrel??e.root,muzzleX:n.muzzle[0],flashColor:n.flash??t.accent,kick:n.kick??2.6,fire(){u=1,l=Math.min(1,l+(n.heat??.14)),n.fire?.()},reload(e,t){let i=r.left.position;if(n.feed){d=n.feed(e,t,i)??0;return}let l=!t&&!!n.rack,{out:u,reach:f}=ud(e,l);r.mag.position.copy(r.mag.userData.pivot),r.mag.position.x+=a*u,r.mag.position.y+=o*u,r.mag.position.z+=s*u,r.mag.rotation.z=c*u,d=e<0||!l?0:mu(e,.82,.88)*(1-mu(e,.9,.93));let p=e<0||!l?0:mu(e,.72,.82),[m,h]=n.rack??[0,0],g=f*(1-p),_=f*p;i.set(n.reach[0]*g+a*u+m*_-(n.slide??34)*d,n.reach[1]*g+o*u+h*_,s*u-14*_),n.loading?.(e,t)},tick(e,i,a){if(u=Math.max(0,u-e/(n.cycle??.07)),l=Math.max(0,l-e*.9),r.bolt&&(r.bolt.position.x=-(n.slide??34)*Math.max(u,d,n.holdOpen&&!i.reloading&&i.ammo===0?.8:0)),r.trigger&&(r.trigger.rotation.z=i.firing?-.28:0),t.coil.emissiveIntensity=(t.alien?1+l*.9:1.2+l*3)*(i.ammo>0?1:.25),n.holo){let{ring:e,holo:t}=n.holo;e.visible=i.ads>.35,e.scale.setScalar(Math.max(.01,Math.min(1,(i.ads-.35)/.5))),t.opacity=1-.45*i.ads}n.display.set(i.ammo,i.mag,i.reloading?i.reload:null),n.tick?.(e,i,{back:u,pull:d,heat:l,view:a})},setAttachments(e){let[t,i]=n.barrelMove??[44,-38];r.barrel&&(r.barrel.position.x=r.barrel.userData.pivot.x+(e.barrel===`long_barrel`?t:e.barrel===`short_barrel`?i:0)),r.damper.visible=e.muzzle===`recoil_damper`,r.longBrake.visible=e.muzzle===`long_brake`,r.brake&&(r.brake.visible=!r.damper.visible&&!r.longBrake.visible),this.muzzleX=n.muzzle[0]+(r.longBrake.visible?n.longer??36:0),r.steady.visible=e.grip===`steady_grip`,r.fast.visible=e.grip===`quick_grip`,r.quick.visible=e.mag===`quick_mag`,r.drum.visible=e.mag===`drum_mag`},skin:null,mastered:!1,setMastered(e){this.mastered=e,this.paint()},applySkin(e){this.skin=e?.tier===`Common`?null:e,this.paint()},paint(){let e=new B(this.skin?.body??0);t.light.color.copy(i.light),t.steel.color.copy(i.steel),this.skin&&(t.light.color.lerp(e,t.alien?.88:.7),t.steel.color.lerp(e,t.alien?.88:.35)),t.trim.color.copy(i.trim),t.bore?.color.copy(i.bore),this.mastered&&(t.trim.color.set(Xu),t.bore?.color.set(Xu)),n.print.color.set(this.mastered?16764778:16777215);let r=this.skin?.emissive??t.accent;t.glow.emissive.set(r),t.coil.emissive.set(r);for(let e of n.tinted??[])e.emissive.set(r);n.display.color=Zu(r)}}}var pd=(e,t)=>new du(Zu(e.accent),t);function md(){let e=new su,t=Qu(16751150);e.plate([[40,120],[72,92],[330,92],[372,112],[372,188],[330,208],[84,208],[44,184]],62,t.steel,{bevel:8}),e.plate([[70,106],[212,106],[228,122],[362,122],[362,184],[326,200],[90,200],[58,180],[58,120]],67,t.light,{bevel:2});let n=Array.from({length:5},(e,t)=>{let n=254+t*18;return[[n,146],[n+9,146],[n+4,178],[n-5,178]]});for(let r of[-1,1])e.plate([[236,138],[346,138],[346,186],[236,186]],4,t.dark,{z:r*34,bevel:1,holes:n});e.plate([[360,100],[424,96],[438,110],[438,190],[424,206],[360,200]],74,t.dark,{bevel:8,round:2});for(let n of[-1,1])for(let r=0;r<3;r++)e.box(374+r*19,118,9,64,3,t.coil,{z:n*37});for(let n=0;n<3;n++)e.box(374+n*19,96,9,3,44,t.coil);e.bolts([[60,132],[60,172],[350,128],[348,192],[200,98]],33.5,t.trim,{r:4});for(let n of[150,330])e.pipe([[n,96],[n,58]],7,t.trim,{seg:3});e.pipe([[150,58],[330,58]],7,t.trim,{seg:3}),e.plate([[170,46],[310,46],[314,66],[166,66]],26,t.rubber,{bevel:6,round:2}),rd(e,t,204,47);let r=e.group(),i=e.group(r);e.tube(430,150,250,7,t.dark,{group:i});for(let n=0;n<6;n++){let r=n*Math.PI/3;e.tube(424,150-Math.sin(r)*29,290,8.5,n%2?t.bore:t.trim,{z:Math.cos(r)*29,group:i,seg:14})}for(let n of[470,580,676]){e.tube(n,150,20,43,t.dark,{group:i,seg:12});for(let r=0;r<6;r++){let a=(r+.5)*Math.PI/3;e.ball(n+10,150-Math.sin(a)*42,Math.cos(a)*42,4.5,t.glow,{group:i})}}for(let n=0;n<6;n++){let r=n*Math.PI/3;e.tube(713,150-Math.sin(r)*29,2,5,t.black,{z:Math.cos(r)*29,group:i,seg:12})}let a=ad(e,t,r,700,150,42,e.group(r));e.plate([[420,198],[566,198],[566,208],[420,212]],22,t.dark,{bevel:3}),e.plate([[508,204],[556,204],[550,280],[516,280]],28,t.rubber,{bevel:7,round:2}),ed(e,t,96,200,{h:86,w:46,lean:18});let o=td(e,t,142,204,50,30),s=e.group(e.root,[266,232]),c=[];e.disc(266,232,60,54,t.dark,{group:s});for(let n of[-1,1])e.hoop(266,232,58,4,t.trim,{z:n*26,group:s}),e.disc(266,232,18,4,t.light,{z:n*28,group:s});for(let n=0;n<12;n++){let r=e.group(s,[266,232]);c.push(r);for(let i of[-1,1])e.hoop(266,232,41,4,t.glow,{z:i*27,seg:5,from:Math.PI/2-(n+.85)*Math.PI/6,arc:Math.PI/6*.72,group:r})}let l=e.group(s),u=e.group(s);e.pipe([[240,286],[246,308],[286,308],[292,286]],5,t.rubber,{group:l}),e.disc(266,232,66,34,t.dark,{group:u});for(let n of[-1,1])e.hoop(266,232,64,3,t.glow,{z:n*18,group:u});let d=_u(),f=e.group(),p=e.group();yu(e,d,{x:116,y:204,group:p,trigger:[52,-6]}),xu(e,d,{x:532,y:210,halfW:17,lean:6,group:f});let m=pd(t),h=cd(e,t,m,{x:132,y:152,w:74,h:36,z:34,rear:[88,78],rearW:48,mark:`fox`,text:`MR-07`,mx:296,my:131,mw:70,mz:33.5});return fd(e,t,{parts:{barrel:r,wheel:i,mag:s,left:f,right:p,trigger:o,quick:l,drum:u,...a,...od(e,t,470,208)},display:m,print:h,scale:98e-5,hip:[.19,-.175,-.1],sight:26,muzzle:[716,150],barrelMove:[30,-30],longer:72,kick:1.5,heat:.07,reach:[-236,-50],away:[-40,-260,-60,.9],tick(e,t){i.rotation.x+=e*32*(t.spin??0);let n=(t.reloading?Math.max(0,(t.reload-.62)/.38):Math.min(1,t.ammo/t.mag))*12;c.forEach((e,t)=>{e.visible=t<Math.ceil(n-.001)})}})}var hd={mag:120,body:22,head:40,rpm:900,auto:!0,reload:3,zoom:.85,color:16746496},gd=.6,_d=.8,vd=class extends Ju{static info=Yu(hd);constructor(e,t,n,r){super(e,t,n,r,hd,md())}get spinProgress(){return this._spin??0}get isHeavyFiring(){return this._triggerHeld&&this.spinProgress>=.9}tryFire(){return this.spinProgress<1?null:super.tryFire()}update(e){super.update(e);let t=this._triggerHeld&&!this.reloading;this._spin=Math.min(1,Math.max(0,this.spinProgress+(t?e/gd:-e/_d)))}};function yd(){let e=new su,t=Qu(16724040);e.plate([[20,118],[54,110],[190,122],[190,146],[96,152],[84,200],[40,208],[22,196]],30,t.dark,{bevel:5,holes:[[[60,148],[88,146],[78,188],[50,192]]]}),e.plate([[12,116],[28,114],[32,206],[16,208]],34,t.rubber,{bevel:4}),e.plate([[70,98],[168,98],[176,112],[66,110]],28,t.rubber,{bevel:5,round:2}),e.plate([[178,112],[204,102],[420,102],[442,116],[442,162],[420,178],[204,178],[180,164]],40,t.steel,{bevel:6}),e.plate([[200,124],[300,124],[314,138],[436,138],[436,160],[416,172],[210,172],[194,160]],45,t.light,{bevel:2});for(let n of[-1,1])e.plate([[330,108],[412,108],[412,126],[338,126]],3,t.black,{z:n*20,bevel:.5});for(let n of[-1,1])e.box(212,112,80,4,3,t.glow,{z:n*20});e.bolts([[192,118],[430,126],[412,168],[196,162]],22.5,t.trim),nd(e,t,216,97,200),id(e,t,204,52,214,25),e.plate([[436,124],[500,128],[506,140],[500,166],[436,172]],34,t.rubber,{bevel:6,round:2});let n=e.group();for(let r of[126,147])e.tube(420,r,296,5.5,t.bore,{group:n});e.box(430,134.5,270,4,5,t.coil,{group:n});for(let r of[520,580,640]){e.plate([[r,114],[r+20,114],[r+24,120],[r+24,154],[r+20,160],[r,160]],26,t.dark,{bevel:3,group:n});for(let i of[-1,1])e.box(r+8,131,9,11,2.5,t.glow,{z:i*13,group:n})}let r=e.group(n);e.plate([[694,112],[738,118],[744,137],[738,156],[694,162]],34,t.dark,{bevel:4,group:r});for(let n of[-1,1])e.box(712,130,22,14,3,t.glow,{z:n*17,group:r});let i=ad(e,t,n,690,137,20,r),a=e.group(n,[506,160]);e.box(496,154,22,12,30,t.trim,{group:a});for(let n of[-1,1])e.pipe([[506,162,n*11],[508,262,n*34]],4.5,t.dark,{group:a,seg:4}),e.pipe([[506,162,n*11],[507,214,n*23]],6.5,t.trim,{group:a,seg:4}),e.ball(508,264,n*34,8,t.rubber,{group:a,sy:.6});let o=e.group();e.tube(352,117,34,6,t.trim,{z:21,group:o}),e.pipe([[378,118,22],[386,124,38],[390,134,50]],4,t.trim,{group:o,seg:8}),e.ball(391,137,53,8.5,t.rubber,{group:o}),ed(e,t,206,172,{h:92,w:44,lean:26});let s=td(e,t,252,174),c=e.group();e.plate([[320,166],[374,166],[380,226],[326,232]],28,t.dark,{bevel:4,group:c}),e.box(336,214,32,4,30.5,t.glow,{group:c,rot:.1});let l=sd(e,t,c,353,230,28,36),u=_u(),d=e.group(),f=e.group();yu(e,u,{x:224,y:176,group:f,trigger:[52,-6]}),bu(e,u,{x:462,y:174,halfW:19,group:d});let p=pd(t),m=cd(e,t,p,{x:246,y:148,w:54,h:28,z:22.5,rear:[176,84],rearW:34,mark:`fox`,text:`MR-03`,mx:356,my:154});return fd(e,t,{parts:{barrel:n,bolt:o,legs:a,mag:c,left:d,right:f,trigger:s,...i,...l,...od(e,t,486,172)},display:p,print:m,fullScope:!0,hip:[.17,-.155,-.05],sight:52,adsZ:.02,muzzle:[746,137],longer:34,kick:5.2,heat:.7,slide:40,cycle:.42,reach:[-108,-52],away:[-40,-240,-50,-.4],rack:[-90,44],tick(e,t){a.rotation.z=1.3*(1-t.ads)}})}var bd={mag:5,body:75,head:100,rpm:92,reload:2.8,zoom:.22,range:500,color:16720452},xd=class extends Ju{static info=Yu(bd);constructor(e,t,n,r){super(e,t,n,r,bd,yd())}};function Sd(){let e=new su,t=Qu(16751150),n=tu(9058834,{rough:.6,metalness:.15}),r=tu(12950091,{rough:.35,metalness:.95});e.plate([[24,138],[60,126],[214,116],[214,160],[136,176],[60,226],[30,222]],32,t.dark,{bevel:6,round:2}),e.plate([[14,136],[32,134],[38,226],[20,228]],36,t.rubber,{bevel:4});for(let t of[-1,1])for(let i=0;i<5;i++){let a=79+i*25,o=150-i*3;e.pipe([[a,o+4,t*19],[a,o+26,t*19]],8,n,{seg:2,round:12}),e.pipe([[a,o+26,t*19],[a,o+33,t*19]],8.6,r,{seg:2,round:12})}for(let n of[-1,1])e.plate([[66,160],[192,144],[192,152],[66,168]],4,t.rubber,{z:n*25,bevel:1});e.plate([[200,110],[224,94],[408,94],[430,108],[430,168],[410,182],[224,182],[204,166]],42,t.steel,{bevel:6}),e.plate([[218,122],[306,122],[320,152],[426,152],[426,166],[406,177],[228,177],[214,164]],46,t.light,{bevel:2});for(let n of[-1,1])e.plate([[320,110],[402,110],[402,138],[330,138]],4,t.black,{z:n*20.5,bevel:.5}),e.box(336,130,58,4,3,t.glow,{z:n*22});e.bolts([[214,114],[420,122],[412,160],[214,160]],23,t.trim),nd(e,t,230,88,176),rd(e,t,262,86);let i=e.group();for(let n of[-1,1])e.box(344,113,46,14,3,t.trim,{z:n*22,group:i});let a=e.group(),o=e.group(a);e.tube(400,120,320,12,t.bore,{group:a}),e.tube(400,152,292,11,t.bore),e.ring(690,152,11,2.5,t.trim),e.plate([[640,112],[652,112],[652,162],[640,162]],14,t.dark,{bevel:2}),e.plate([[684,100],[724,100],[732,112],[732,136],[684,136]],32,t.dark,{bevel:4,group:o});for(let n=0;n<3;n++)e.box(692+n*12,106,6,20,33.5,t.black,{group:o});e.tube(732,118,2,9,t.black,{group:o});let s=ad(e,t,a,678,120,16,o),c=e.group();e.plate([[472,138],[628,138],[638,148],[632,180],[614,190],[486,190],[470,176]],36,t.rubber,{bevel:7,round:2,group:c});for(let n=0;n<8;n++)e.plate([[490+n*17,142],[496+n*17,142],[496+n*17,187],[490+n*17,187]],39,t.dark,{bevel:1,group:c});for(let n of[-1,1])e.box(494,180,118,4,3,t.glow,{z:n*19,group:c});ed(e,t,226,176,{h:88,w:46,lean:26});let l=td(e,t,274,178,60),u=e.group();e.tube(530,158,26,8,n,{z:-24,group:u}),e.tube(522,158,9,8.6,r,{z:-24,group:u}),e.plate([[330,176],[400,176],[392,186],[338,186]],20,t.black,{bevel:2});let d=e.group(),f=e.group();e.plate([[324,178],[406,178],[414,190],[318,190]],30,t.trim,{bevel:2,group:d,holes:[[[340,181],[392,181],[396,187],[336,187]]]}),e.tube(440,152,270,15,t.dark,{group:f}),e.ring(708,152,14,3,t.glow,{group:f});let p=_u(),m=e.group(),h=e.group();yu(e,p,{x:244,y:180,group:h,trigger:[54,-6]}),bu(e,p,{x:546,y:190,halfW:21,group:m});let g=pd(t),_=od(e,t,600,190),v=cd(e,t,g,{x:262,y:148,w:54,h:30,z:23.5,rear:[206,94],rearW:36,mark:`paw`,text:`MR-08`,mx:372,my:165,mw:60}),y=9;return fd(e,t,{parts:{barrel:a,bolt:i,pump:c,left:m,right:h,trigger:l,quick:d,drum:f,shell:u,...s,..._},display:g,print:v,hip:[.168,-.152,-.05],sight:65,adsZ:.02,muzzle:[736,120],longer:34,kick:6.4,heat:.6,slide:26,cycle:.3,feed:dd(4,[-176,-14],u),fire(){y=0},tick(e,t,{pull:n}){y+=e;let r=-62*Math.max(mu(y,.12,.24)*(1-mu(y,.3,.46)),n);c.position.x=r,m.position.x+=r,_.steady.position.x=_.fast.position.x=r}})}var Cd={mag:6,pellets:8,body:18,head:27,cone:3.1,rpm:103,reload:2.4,zoom:.8,range:80,color:16751150},wd=class extends Ju{static info=Yu(Cd);constructor(e,t,n,r){super(e,t,n,r,Cd,Sd())}};function Td(){let e=new su,t=Qu(3536282);for(let n of[-1,1])e.pipe([[222,132,n*11],[120,132,n*11],[106,142,n*11],[103,160,n*11],[103,214,n*11]],4.5,t.dark,{seg:26});e.plate([[92,138],[112,138],[114,222],[94,224]],34,t.rubber,{bevel:4}),e.disc(214,134,11,34,t.trim),e.plate([[206,116],[232,98],[470,98],[528,120],[536,148],[524,178],[470,190],[240,190],[210,172]],40,t.steel,{bevel:6}),e.plate([[222,122],[398,122],[398,172],[240,172],[222,160]],45,t.light,{bevel:2});for(let n of[-1,1])e.box(330,107,46,4,3,t.glow,{z:n*20.5});let n=Array.from({length:4},(e,t)=>{let n=432+t*20;return[[n,124],[n+10,124],[n+6,164],[n-4,164]]});for(let r of[-1,1])e.plate([[410,106],[470,106],[512,124],[518,148],[508,170],[470,182],[410,182]],6,t.light,{z:r*24,bevel:1.5,holes:n});e.plate([[418,116],[500,120],[508,148],[500,172],[418,172]],45,t.coil,{bevel:0}),e.bolts([[222,110],[386,110],[386,181],[500,124]],21,t.trim),nd(e,t,244,92,210),rd(e,t,262,90);let r=e.group(),i=e.group(r);e.tube(510,147,86,8.5,t.bore,{group:r});let a=(t,n,r,a,o)=>{let s=new re;for(let e=0;e<16;e++){let r=e*Math.PI/8,i=e%2?n:t;s[e?`lineTo`:`moveTo`](Math.cos(r)*i,Math.sin(r)*i)}let l=new c(s,{depth:r,bevelEnabled:!0,bevelSize:2,bevelThickness:2,bevelOffset:-2,bevelSegments:1});l.rotateY(Math.PI/2),l.translate(a,3,0),e.add(l,o,i)};a(42,24,8,584,t.light),a(30,17,16,580,t.dark),e.ring(598,147,13,2.6,t.glow,{group:i}),e.ball(597,147,0,8,t.coil,{group:i}),e.ring(579,147,12,2,t.glow,{group:i});let o=ad(e,t,r,548,147,14,i);ed(e,t,288,186,{h:84,w:50,lean:14});let s=td(e,t,340,186,60);e.plate([[410,186],[500,182],[486,216],[474,228],[446,228],[424,210]],30,t.rubber,{bevel:6,round:2});let l=e.group();e.plate([[294,196],[326,196],[316,266],[280,266]],20,t.dark,{bevel:2,group:l}),e.plate([[280,262],[330,262],[326,292],[270,290]],35,t.dark,{bevel:4,group:l}),e.box(286,275,30,4,37,t.glow,{group:l});let u=sd(e,t,l,300,294,26,32),d=_u(),f=e.group(),p=e.group();yu(e,d,{x:308,y:188,group:p,trigger:[56,-4]}),bu(e,d,{x:452,y:198,halfW:22,group:f});let m=pd(t),h=cd(e,t,m,{x:282,y:147,w:56,h:28,z:22.5,rear:[218,104],rearW:34,mark:`paw`,text:`MR-04`,mx:356,my:146});return fd(e,t,{parts:{barrel:r,mag:l,left:f,right:p,trigger:s,...o,...u,...od(e,t,520,176)},display:m,print:h,hip:[.165,-.15,-.12],sight:69,adsZ:.02,muzzle:[606,147],barrelMove:[34,-22],longer:30,kick:1.9,heat:.1,reach:[-146,-92],away:[-30,-240,-40,-.25]})}var Ed={mag:40,body:18,head:26,rpm:900,auto:!0,reload:1.5,zoom:.83,range:300,color:4063136},Dd=class extends Ju{static info=Yu(Ed);constructor(e,t,n,r){super(e,t,n,r,Ed,Td())}};function Od(){let e=new su,t=Qu(2073343);e.plate([[30,112],[64,98],[300,98],[326,122],[326,188],[214,188],[204,178],[104,178],[92,208],[36,214]],40,t.steel,{bevel:6}),e.plate([[24,110],[40,108],[44,216],[28,218]],42,t.rubber,{bevel:4}),e.plate([[76,120],[284,120],[298,134],[298,176],[214,176],[206,150],[120,150],[112,168],[60,172],[60,134]],45,t.light,{bevel:2}),e.plate([[300,92],[470,92],[500,110],[500,160],[470,184],[312,184],[300,170]],46,t.steel,{bevel:6}),e.plate([[330,112],[450,112],[470,130],[470,168],[456,178],[322,178],[312,166],[312,124]],51,t.light,{bevel:2});for(let n of[-1,1])e.box(130,130,60,4,3,t.glow,{z:n*23});e.bolts([[68,112],[312,106],[486,116],[462,172]],24,t.trim),nd(e,t,236,87,220);let n=Array.from({length:4},(e,t)=>{let n=514+t*20;return[[n,120],[n+11,120],[n+7,148],[n-4,148]]});for(let r of[-1,1])e.plate([[486,106],[592,112],[604,122],[604,148],[592,158],[486,162]],7,t.dark,{z:r*18,bevel:2,holes:n});e.plate([[486,106],[592,112],[604,122],[600,126],[588,118],[486,113]],32,t.dark,{bevel:2}),e.plate([[486,155],[588,152],[600,144],[604,148],[592,158],[486,162]],32,t.dark,{bevel:2});for(let n=0;n<8;n++)e.ring(506+n*12,134,10.5,3,t.coil);let r=e.group();e.tube(500,135,170,9,t.bore,{group:r});let i=ad(e,t,r,666,135,18),a=e.group();for(let n of[-1,1])e.box(356,99,70,8,3,t.black,{z:n*23});e.box(392,99,12,8,64,t.trim,{group:a});let o=e.group(),s=e.group();id(e,t,250,52,190,20,o),e.ring(249,52,19.5,2.4,t.dark,{group:s,seg:44});let c=e.group(s);e.ball(252,52,0,.7,t.glow,{group:c});for(let[n,r,i,a]of[[60,0,6,.5],[51.7,9,.5,6],[51.7,-9,.5,6]])e.box(252,n,.5,i,a,t.glow,{z:r,group:c});ed(e,t,312,180,{h:88,w:44,lean:16});let l=td(e,t,358,180,60),u=e.group();e.plate([[120,170],[186,170],[196,262],[132,270]],28,t.dark,{bevel:4,group:u});for(let n=0;n<2;n++)e.plate([[124,206+n*22],[192,198+n*22],[192.5,202+n*22],[125,210+n*22]],30.5,t.black,{bevel:0,group:u});e.box(143,250,34,5,30.5,t.glow,{group:u,rot:.1});let d=sd(e,t,u,164,268,32),f=_u(),p=e.group(),m=e.group();yu(e,f,{x:330,y:184,group:m,trigger:[53,-6]}),bu(e,f,{x:540,y:160,halfW:20,group:p});let h=pd(t),g=cd(e,t,h,{x:253,y:147,w:58,h:30,z:23,rear:[196,100],mark:`paw`,text:`MR-02`,mx:400,my:148,mz:25.5});return fd(e,t,{parts:{barrel:r,bolt:a,mag:u,left:p,right:m,trigger:l,...i,...d,...od(e,t,590,160)},display:h,print:g,hip:[.18,-.168,-.08],sight:52,adsZ:.13,muzzle:[722,135],kick:3.6,heat:.22,reach:[-376,-104],away:[-40,-240,-60,-.4],rack:[-140,50],holdOpen:!0,tick(e,t){o.visible=t.ads<.55,c.visible=!o.visible}})}var kd={mag:25,body:30,head:60,rpm:400,auto:!0,reload:2.2,zoom:.62,color:2792959},Ad=class extends Ju{static info=Yu(kd);constructor(e,t,n,r){super(e,t,n,r,kd,Od())}},jd=4857734,Md=Math.PI/3;function Nd(){let e=new su,t=$u(16738844,2287359),n=e.shell([[34,176,182,3],[60,122,214,24],[110,96,220,34],[160,86,206,36],[196,92,196,30]],t.steel),r=e.shell([[146,118,188,22],[190,84,210,42],[270,68,224,52],[372,66,227,54],[460,80,218,50],[530,98,204,42]],t.light);e.inlay([[70,186],[86,140],[120,112],[160,102]],n,2.4,t.glow),e.inlay([[186,108],[260,88],[366,84],[440,88],[500,104]],r,2.4,t.second),e.inlay([[430,76],[416,112],[412,150],[418,190],[432,222]],r,1.8,t.dark),e.plate([[240,72],[276,56],[430,56],[452,68],[430,74],[280,72]],18,t.dark,{bevel:4});for(let n=0;n<5;n++)e.box(288+n*27,52,14,6,11,t.trim);let i=e.group(),a=e.shell([[480,90,210,44],[560,84,216,52],[640,84,216,54],[700,93,207,50]],t.steel,{group:i});for(let n of[100,200])e.inlay([[544,n],[610,n+(n<150?-4:4)],[682,n]],a,2.4,t.glow,{group:i});e.ring(701,150,52,5,t.trim,{group:i,seg:40}),e.tube(697,150,6,49,t.dark,{group:i,seg:36});for(let[n,r]of[[40,702],[28,704]])e.ring(r,150,n,3.4,t.coil,{group:i,seg:36});e.ball(700,150,0,20,t.coil,{group:i,sx:.35});let o=e.group(i),s=e.group(i),c=e.group(i);e.ring(664,150,60,7,t.trim,{group:s,seg:36}),e.ring(680,150,57,3,t.second,{group:s,seg:36});for(let n=0;n<3;n++)e.ring(716+n*15,150,50-n*4,3.4,t.trim,{group:c,seg:36});for(let n of[-1,1])e.hoop(338,148,62,4.5,t.trim,{z:n*51,seg:40}),e.disc(338,148,61,6,t.dark,{z:n*50,seg:40});let l=e.group(e.root,[338,148]),u=[];for(let n=0;n<6;n++){let r=n*Md+.3,i=338+Math.cos(r)*38,a=148-Math.sin(r)*38,o=nu(16738844,1.5);u.push(o);for(let n of[-1,1])e.ball(i,a,n*53,11,o,{group:l}),e.hoop(i,a,13,1.8,t.trim,{z:n*54,seg:18,group:l})}for(let n of[-1,1])e.ball(338,148,n*53,14,t.light,{group:l,sz:.5});e.plate(`M244 204 Q252 254 212 292 Q190 294 180 280 Q206 244 200 196 Z`,34,t.steel,{bevel:8,round:3}),e.pipe([[300,216],[294,238],[266,246],[244,236]],3.2,t.trim,{caps:!1});let d=e.group(e.root,[272,218]);e.pipe([[270,216],[265,226],[272,236]],2.8,t.second,{group:d});let f=e.group(),p=e.group();for(let n of[-1,1])e.pipe([[300,196,n*54],[338,214,n*56],[376,196,n*54]],4,t.trim,{group:f}),e.hoop(338,148,69,5,t.second,{z:n*49,seg:40,group:p});let m=e.group();e.ball(470,205,-32,13,t.coil,{group:m});let h=_u(),g=e.group(),_=e.group();yu(e,h,{x:222,y:208,group:_,trigger:[50,0]}),bu(e,h,{x:486,y:226,halfW:34,group:g});let v=pd(t,{holo:!0}),y=ld(e,t,v,{x:190,y:56,z:-44,mark:`fox`,mx:462,my:150,mz:r(466,150)+3,ring:[330,26]}),b=0,x=0;return fd(e,t,{parts:{barrel:i,chamber:l,left:g,right:_,trigger:d,quick:f,drum:p,shell:m,brake:o,damper:s,longBrake:c,...od(e,t,560,214)},display:v,holo:y,print:y.print,tinted:u,scale:98e-5,hip:[.185,-.17,-.06],sight:26,muzzle:[712,150],barrelMove:[28,-28],longer:40,kick:6,heat:.9,feed:dd(4,[-110,30],m),fire(){b+=Md},tick(e,n){n.reloading&&(b=Math.max(b,x+(n.reload>.1&&n.reload<.88?e*2.2:0))),x+=(b-x)*(1-Math.exp(-14*e)),l.rotation.z=-x;let r=n.reloading?Math.floor(n.reload*1.15*n.mag):n.ammo,i=Math.round(b/Md);u.forEach((e,n)=>{let a=((n-i-1)%6+6)%6<r;e.emissiveIntensity=a?1.6:.5,a?e.emissive.copy(t.coil.emissive):e.emissive.set(jd)})}})}var Pd={mag:4,body:140,rpm:67,reload:3.2,zoom:.82,color:16742958},Fd=class extends Ju{static info=Yu(Pd);constructor(e,t,n,r){super(e,t,n,r,Pd,Nd())}_shoot(){return{launch:{speed:34,lift:2.4,gravity:18,size:.13,radius:4.5,damage:Pd.body,min:30}}}};function Id(){let e=new su,t=Qu(3536282);e.plate([[290,160],[370,160],[352,226],[338,272],[260,270],[268,220]],34,t.rubber,{bevel:9,round:3});for(let n=0;n<6;n++)e.plate([[278,196+n*11],[350,190+n*11],[349,193+n*11],[277,199+n*11]],36,t.black,{bevel:0});e.plate([[272,146],[556,146],[556,168],[540,182],[452,182],[436,168],[272,168]],36,t.dark,{bevel:4});for(let n of[-1,1])e.box(470,162,50,6,3,t.glow,{z:n*17.5});let n=e.group();e.plate([[250,104],[272,92],[540,92],[562,106],[562,150],[262,150],[262,126]],40,t.steel,{bevel:5,group:n});for(let r=0;r<6;r++)e.plate([[282+r*9,106],[286+r*9,106],[283+r*9,140],[279+r*9,140]],41.5,t.black,{bevel:0,group:n});e.plate([[300,89],[520,89],[526,95],[294,95]],24,t.rubber,{bevel:2,group:n});let r=Array.from({length:4},(e,t)=>{let n=470+t*19;return[[n,110],[n+10,110],[n+6,132],[n-4,132]]});for(let i of[-1,1])e.plate([[450,100],[540,100],[550,110],[550,140],[450,140]],4,t.light,{z:i*20.5,bevel:1,holes:r,group:n});e.box(458,106,86,30,40.5,t.coil,{group:n}),e.plate([[346,97],[442,97],[442,145],[346,145]],43,t.dark,{bevel:2,group:n});for(let r of[-1,1])e.plate([[276,80],[294,80],[298,94],[272,94]],8,t.dark,{z:r*11,bevel:2,group:n});for(let r of[-1,1])e.ball(273,85,r*11,2,t.glow,{group:n});e.plate([[528,80],[542,80],[546,94],[526,94]],7,t.dark,{bevel:2,group:n}),e.ball(526,85,0,2.4,t.glow,{group:n}),e.bolts([[454,144],[336,100]],20.5,t.trim,{group:n});let i=e.group();e.tube(520,122,58,8.5,t.bore,{group:i}),e.ring(576,122,8.5,2,t.trim,{group:i}),e.tube(577,122,2,5,t.black,{group:i});let a=ad(e,t,i,566,122,14,e.group(i)),o=td(e,t,368,164,66,40),s=e.group();e.plate([[300,180],[344,180],[326,274],[278,274]],22,t.trim,{bevel:2,group:s}),e.plate([[254,268],[340,272],[336,290],[250,286]],37,t.dark,{bevel:4,group:s}),e.box(268,277,52,4,39,t.glow,{group:s,rot:-.04});let c=sd(e,t,s,294,292,30,30),l=_u(),u=e.group(),d=e.group();yu(e,l,{x:328,y:166,group:d,trigger:[60,-2],lean:22}),xu(e,l,{x:338,y:184,halfW:32,lean:22,group:u});let f=pd(t),p=cd(e,t,f,{x:394,y:121,w:62,h:31,z:22,mark:`fox`,text:`MR-05`,mx:496,my:157,mz:17,mw:1});for(let t of e.root.children.filter(e=>e.isMesh&&e.material.map===f.tex))n.add(t);return fd(e,t,{parts:{barrel:i,bolt:n,mag:s,left:u,right:d,trigger:o,...a,...c,...od(e,t,500,184)},display:f,print:p,scale:98e-5,hip:[.15,-.155,-.17],sight:82,adsZ:-.2,muzzle:[582,122],barrelMove:[22,-10],longer:72,kick:3.4,heat:.3,slide:44,holdOpen:!0,reach:[-30,-110],away:[-50,-240,-40,-.2],rack:[-40,90]})}var Ld={mag:8,body:45,head:90,rpm:270,reload:1.6,zoom:.8,range:350,color:4063136},Rd=class extends Ju{static info=Yu(Ld);constructor(e,t,n,r){super(e,t,n,r,Ld,Id())}},zd=[0,0,0,.25,0,-.35,1,-.6,.15,0,.3,.1,0,0,0,0],Bd=class extends du{set(e,t,n,r=0){let i=Math.floor(r*12),a=`${i}/${e}/${n===null}/${this.color}`;if(a===this._last)return;this._last=a;let o=this.c.getContext(`2d`),s=e<=t*.25?`#ff4b3a`:this.color;o.globalAlpha=1,o.fillStyle=`#02090e`,o.fillRect(0,0,256,128),o.globalAlpha=.14,o.fillStyle=s,o.fillRect(0,0,256,128),o.globalAlpha=1,o.strokeStyle=s,o.lineWidth=6,o.lineJoin=`round`,o.shadowColor=s,o.shadowBlur=12,o.beginPath();for(let e=0;e<=32;e++)o.lineTo(8+e*4.6,62-(n===null?zd[(e+i)%16]:0)*38);o.stroke(),o.font=`700 60px Menlo, Consolas, monospace`,o.textAlign=`center`,o.textBaseline=`middle`,o.fillStyle=s,o.fillText(n===null?String(e).padStart(2,`0`):`··`,208,64),o.shadowBlur=0,o.fillRect(8,112,240*(n??Math.min(1,e/t)),7),this.tex.needsUpdate=!0}};function Vd(){let e=new su,t=Qu(3536282,{body:7832207,panel:10266548,rough:.72}),n=t.trim;t.ink=`#27303f`,e.plate([[56,130],[90,120],[210,122],[210,148],[132,154],[112,202],[66,208]],30,t.dark,{bevel:5}),e.plate([[46,126],[62,124],[68,210],[50,212]],34,t.rubber,{bevel:4});for(let n of[-1,1])e.box(120,134,60,4,3,t.glow,{z:n*15});e.plate([[200,114],[226,100],[452,100],[478,116],[478,166],[456,184],[232,184],[204,168]],40,t.steel,{bevel:7,round:2}),e.plate([[222,126],[350,126],[362,138],[468,138],[468,162],[450,176],[236,176],[222,164]],45,t.light,{bevel:2}),e.plate([[236,108],[440,108],[456,118],[456,126],[368,126],[356,115],[236,115]],43.5,t.dark,{bevel:1}),e.bolts([[214,120],[464,122],[444,168],[214,162]],22,n),nd(e,t,232,94,216),rd(e,t,290,92);let r=e=>{let t=484+e*32;return`M${t+9} 118 H${t+13} Q${t+22} 118 ${t+22} 127 V153 Q${t+22} 162 ${t+13} 162 H${t+9} Q${t} 162 ${t} 153 V127 Q${t} 118 ${t+9} 118 Z`};for(let t of[-1,1])e.plate([[466,108],[580,112],[596,126],[592,154],[572,168],[466,172]],6,n,{z:t*20,bevel:1.5,holes:[0,1,2].map(r)});e.plate([[466,108],[580,112],[594,125],[590,154],[572,168],[466,172]],30,t.black,{bevel:1}),e.plate([[470,104],[578,108],[584,114],[470,111]],38,t.dark,{bevel:1});let i=[0,1,2].map(n=>{let r=e.group(e.root,[495+n*32,158]);return e.pipe([[495+n*32,155],[495+n*32,125]],6.5,t.coil,{group:r,seg:4,squash:2.9}),r}),a=e.group(),o=e.group(a);e.tube(560,141,106,7,t.bore,{group:a}),e.plate([[656,124],[700,128],[706,141],[700,154],[656,158]],28,t.dark,{bevel:4,group:o});for(let n of[-1,1])e.box(676,137,22,7,3,t.glow,{z:n*14,group:o});let s=ad(e,t,a,652,141,14,o);ed(e,t,250,180,{h:88,w:46,lean:24});let c=td(e,t,298,180),l=e.group();e.plate([[362,172],[410,172],[416,248],[370,254]],26,t.dark,{bevel:4,group:l});for(let n of[-1,1])e.plate([[378,196],[398,194],[402,236],[383,239]],2,t.glow,{z:n*13,bevel:0,group:l});let u=sd(e,t,l,394,252,26),d=_u(),f=e.group(),p=e.group();yu(e,d,{x:268,y:184,group:p,trigger:[54,-6]}),bu(e,d,{x:520,y:172,halfW:21,group:f});let m=new Bd(`#35f59a`),h=cd(e,t,m,{x:282,y:149,w:84,h:38,z:22.5,rear:[204,94],mark:`paw`,text:`MR-06`,mx:400,my:155}),g=0;return fd(e,t,{parts:{barrel:a,mag:l,left:f,right:p,trigger:c,...s,...u,...od(e,t,574,168)},display:{set(e,t,n){m.set(e,t,n,g)},set color(e){m.color=e}},print:h,hip:[.165,-.155,-.07],sight:71,adsZ:.03,muzzle:[708,141],longer:34,kick:2.3,heat:.2,reach:[-128,-66],tick(e,t){g+=e;let n=t.reloading?Math.max(0,(t.reload-.6)/.4):Math.min(1,t.ammo/t.mag);i.forEach((e,t)=>{e.scale.y=Math.min(1,Math.max(.02,n*3-(2-t)))})}})}var Hd={mag:30,body:27,head:42,rpm:900,auto:!0,reload:1.9,zoom:.76,color:4063136},Ud=3,Wd=215,Gd=class extends Ju{static info={...Yu(Hd),rpm:6e4*Ud/(12e4/Hd.rpm+Wd)};constructor(e,t,n,r){super(e,t,n,r,Hd,Vd())}get wantsFire(){return this._left>0&&!this.reloading}cancel(){this._left=0}_ready(){return!this._left&&performance.now()-(this._burstEnd??0)<Wd?!1:super._ready()}_spend(){super._spend(),this._left=(this._left||Ud)-1,this.ammo<=0&&(this._left=0),this._left||(this._burstEnd=performance.now())}_startReload(){this._left=0,super._startReload()}};function Kd(){let e=new su,t=$u(10354474,2287359),n=e.shell([[84,150,178,8],[104,112,200,28],[160,92,212,38],[226,84,216,42],[320,92,212,40],[404,118,190,28]],t.light);e.shell([[42,148,156,3],[60,124,184,20],[92,112,202,31],[116,112,204,33]],t.steel),e.inlay([[118,164],[136,126],[172,108],[220,100]],n,2.4,t.second),e.inlay([[396,124],[336,130],[300,152],[336,178],[396,186]],n,2,t.dark),e.plate([[190,90],[226,72],[350,76],[372,92],[346,92],[230,86]],16,t.dark,{bevel:4});for(let n=0;n<4;n++)e.box(240+n*26,69+n,13,6,10,t.trim);let r=`M160 130 H272 Q286 130 286 144 V156 Q286 170 272 170 H160 Q146 170 146 156 V144 Q146 130 160 130 Z`,i=e.group(),a=e.group(i,[152,150]);for(let n of[-1,1]){e.plate(r,7,t.trim,{z:n*44,bevel:2,holes:[`M161 136 H271 Q280 136 280 145 V155 Q280 164 271 164 H161 Q152 164 152 155 V145 Q152 136 161 136 Z`],round:2}),e.plate(r,4,t.black,{z:n*41,bevel:0});for(let r of[180,208,236])e.box(r-2.5,131,5,38,4,t.dark,{z:n*50});e.pipe([[164,150,n*42],[268,150,n*42]],12,t.coil,{group:a,seg:4,round:14,squash:.55})}e.plate([[166,206],[264,206],[256,222],[176,222]],30,t.dark,{bevel:5,round:2,group:i}),e.box(186,213,58,4,31.5,t.glow,{group:i});let o=e.group(i),s=e.group(i);e.pipe([[192,220],[198,238],[234,238],[240,220]],3.6,t.trim,{group:o});for(let n of[-1,1])e.pipe([[176,220,n*22],[256,220,n*22]],11,t.glow,{group:s,seg:4});let c=e.group(),l=e.group(c,[384,110]),u=e.group(c,[384,194]),d=e.shell([[366,118,146,10],[392,68,132,30],[430,66,112,34],[500,78,108,28],[560,104,124,16],[610,145,149,2]],t.light,{group:l}),f=e.shell([[366,158,186,10],[392,172,236,30],[430,192,238,34],[500,196,226,28],[560,180,200,16],[610,155,159,2]],t.steel,{group:u});e.inlay([[410,80],[470,84],[530,98],[580,126]],d,2.4,t.glow,{group:l}),e.inlay([[410,224],[470,220],[530,206],[580,178]],f,2.4,t.second,{group:u});let p=[0,1,2].map(n=>{let r=e.group(c,[438+n*40,152]);return e.ring(438+n*40,152,33-n*7,3,t.coil,{group:r,seg:32}),r}),m=nu(10354474,1.6),h=e.group(c);e.tube(400,152,212,3.4,m,{group:h}),e.ball(402,152,0,13,m,{group:c}),e.tube(380,152,24,12,t.dark,{group:c});let g=e.group(c),_=e.group(c),v=e.group(c);e.ring(570,152,36,5,t.trim,{group:_,seg:32}),e.ring(582,152,33,2.4,t.second,{group:_,seg:32});for(let n=0;n<3;n++)e.ring(622+n*15,152,12-n*1.6,2.6,t.trim,{group:v});e.plate(`M236 196 Q246 250 206 290 Q186 292 176 278 Q200 240 194 190 Z`,32,t.steel,{bevel:8,round:3}),e.pipe([[292,206],[286,228],[260,236],[238,228]],3,t.trim,{caps:!1});let y=e.group(e.root,[264,210]);e.pipe([[262,208],[257,218],[264,228]],2.8,t.second,{group:y});let b=_u(),x=e.group(),S=e.group();yu(e,b,{x:216,y:200,group:S,trigger:[48,0]}),bu(e,b,{x:356,y:212,halfW:28,group:x});let C=pd(t,{holo:!0}),w=ld(e,t,C,{x:160,y:66,z:-36,mark:`paw`,mx:206,my:190,mz:n(210,190)+3,ring:[300,40]}),T=0;return fd(e,t,{parts:{barrel:c,mag:i,left:x,right:S,trigger:y,quick:o,drum:s,brake:g,damper:_,longBrake:v,...od(e,t,470,236)},display:C,holo:w,print:w.print,tinted:[m],scale:.00104,hip:[.175,-.152,-.07],sight:40,muzzle:[612,152],barrelMove:[26,-24],longer:44,kick:.35,heat:.06,reach:[-140,-8],away:[-30,-230,-60,-.5],tick(e,t,{heat:n}){T+=((t.firing&&t.ammo>0&&!t.reloading?1:0)-T)*(1-Math.exp(-16*e)),p.forEach((t,n)=>{t.rotation.x+=e*(1+T*14)*(n%2?-1:1),t.scale.setScalar(1+T*.12*Math.sin(performance.now()/40+n*2))}),h.visible=T>.05,h.scale.set(1,T,T),m.emissiveIntensity=1+T*1.4,l.rotation.z=T*.05+n*.02,u.rotation.z=-l.rotation.z,a.scale.x=Math.max(.02,t.reloading?t.reload<.5?t.ammo/t.mag:1:Math.min(1,t.ammo/t.mag))}})}var qd={mag:100,body:13,head:19,rpm:900,auto:!0,reload:2.1,zoom:.8,range:45,color:11992892},Jd=class extends Ju{static info=Yu(qd);constructor(e,t,n,r){super(e,t,n,r,qd,Kd())}_shoot(){return{...this._ray(),beam:!0}}};function Yd(){let e=new su,t=$u(2287359,16723919),n=e.shell([[28,152,168,4],[60,104,206,30],[160,74,224,48],[260,69,230,52],[360,82,216,46],[442,112,188,30],[468,138,162,10]],t.light);e.shell([[104,74,80,3],[150,52,100,20],[220,46,92,24],[300,68,76,4]],t.steel),e.inlay([[54,160],[66,122],[104,100],[150,94]],n,2.4,t.second);for(let n=0;n<4;n++)e.box(172+n*22,43+Math.abs(n-1.5),12,6,10,t.trim);let r=[0,1,2,3].map(r=>{let i=nu(2287359,1.5),a=216+r*46,o=[[a,114],[a+9,132],[a+11,150],[a+9,168],[a,186]];return e.inlay(o,n,7.5,t.dark,{lift:-2}),e.inlay(o,n,3.6,i,{lift:4.5}),i}),i=e.group(),a=e.group(i,[410,112]),o=e.group(i,[410,188]),s=e.shell([[394,108,140,16],[440,70,140,28],[500,54,106,28],[580,50,84,25],[660,58,88,20],[716,72,102,12],[738,88,112,3]],t.light,{group:a}),c=e.shell([[394,160,192,16],[440,160,230,28],[500,194,246,28],[580,216,250,25],[660,212,242,20],[716,198,228,12],[738,188,212,3]],t.steel,{group:o});e.inlay([[424,96],[490,76],[580,66],[700,84]],s,2.6,t.second,{group:a}),e.inlay([[424,204],[490,224],[580,234],[700,216]],c,2.6,t.second,{group:o});let l=nu(2287359,1.7),u=e.group(i,[580,150]),d=e.group(i,[580,150]),f=e.group(i,[580,150]);e.ball(580,150,0,30,l,{group:u});for(let n=0;n<6;n++)e.hoop(580,150,46,2.2,t.second,{from:n*Math.PI/3,arc:.74,seg:10,group:d});e.ring(580,150,42,1.5,t.trim,{group:f,seg:40}),e.ball(470,150,0,13,t.coil,{group:i,sx:.6});let p=e.group(i),m=e.group(i),h=e.group(i);e.ring(668,150,66,5,t.trim,{group:m,seg:40}),e.ring(680,150,63,2.4,t.glow,{group:m,seg:40});for(let n of[100,200])for(let r=0;r<3;r++)e.ring(734+r*13,n,11-r*2.4,2.8,t.trim,{group:h});e.plate(`M212 206 Q224 256 184 294 Q160 296 152 280 Q176 246 168 200 Z`,34,t.steel,{bevel:8,round:3}),e.pipe([[270,222],[264,242],[238,250],[214,242]],3.2,t.trim,{caps:!1});let g=e.group(e.root,[242,226]);e.pipe([[240,222],[235,232],[242,242]],2.8,t.glow,{group:g});let _=e.group();e.shell([[286,214,222,5],[304,210,248,18],[340,208,252,20],[368,206,242,15],[382,206,224,4]],t.dark,{group:_});for(let n of[-1,1])e.pipe([[304,236,n*18],[336,242,n*20],[366,234,n*15]],2.8,t.coil,{group:_});let v=e.group(_),y=e.group(_);e.pipe([[316,248],[322,266],[350,266],[356,248]],3.6,t.trim,{group:v});for(let n of[-1,1])e.ball(334,234,n*25,17,t.coil,{group:y});let b=_u(),x=e.group(),S=e.group();yu(e,b,{x:192,y:210,group:S,trigger:[50,0]}),bu(e,b,{x:430,y:220,halfW:30,group:x});let C=pd(t,{holo:!0}),w=ld(e,t,C,{x:120,y:42,z:-44,mark:`paw`,mx:126,my:152,mz:n(128,152)+3,ring:[300,22]}),T=.7,E=0;return fd(e,t,{parts:{barrel:i,upper:a,lower:o,core:u,mag:_,left:x,right:S,trigger:g,quick:v,drum:y,brake:p,damper:m,longBrake:h,...od(e,t,520,240)},display:C,holo:w,print:w.print,tinted:[l,...r],scale:98e-5,hip:[.185,-.168,-.07],sight:22,muzzle:[600,150],barrelMove:[26,-26],longer:40,kick:5.4,heat:.8,reach:[-94,-28],away:[-40,-240,-60,-.5],fire(){T=.05},tick(e,t){E+=e;let n=t.charge??0,i=t.ammo>0&&!(t.reloading&&t.reload<.75);T+=((i?.62+n*.75:.12)-T)*(1-Math.exp(-(n?12:5)*e));let s=n*n*1.6;u.scale.setScalar(T*(1+Math.sin(E*5)*.03)),u.position.y=u.userData.pivot.y+Math.sin(E*2.2)*2+(Math.random()-.5)*s,d.position.y=f.position.y=u.position.y,d.rotation.z+=e*(.8+n*12),f.rotation.set(0,Math.sin(E)*.5,E*(.6+n*6)),d.scale.setScalar(i?.9+T*.2:.4),l.emissiveIntensity=1.3+n*1.6,a.rotation.z=n*.06,o.rotation.z=-a.rotation.z;let c=t.reloading?Math.floor(t.reload*4.4):Math.ceil(t.ammo/t.mag*4);r.forEach((e,t)=>{e.emissiveIntensity=t<c?1.5+(t===c-1?n:0):.12})}})}var Xd={mag:4,body:150,rpm:100,reload:2.8,zoom:.82,color:5108735},Zd=.95,Qd=.18,$d=class extends Ju{static info={...Yu(Xd),rpm:60/Zd};constructor(e,t,n,r){super(e,t,n,r,Xd,Yd())}get charge(){return this._charge??0}get wantsFire(){return!this._triggerHeld&&this.charge>=Qd&&!this.reloading}setTrigger(e){super.setTrigger(e),e&&this.ammo<=0&&this._startReload()}cancel(){this._charge=0}tryFire(){if(!this.wantsFire||!this._ready())return null;let e=this.charge;return this._charge=0,this._spend(),{launch:{speed:30+25*e,lift:0,gravity:0,size:.1+.16*e,radius:1.8+2.4*e,damage:Math.round(45+(Xd.body-45)*e),min:Math.round(15+20*e)}}}_startReload(){this._charge=0,super._startReload()}update(e){super.update(e);let t=performance.now()-this._lastFireMs<6e4/Xd.rpm;this._triggerHeld&&!this.reloading&&!t&&this.ammo>0?this._charge=Math.min(1,this.charge+e/Zd):!this._triggerHeld&&this.charge<Qd&&(this._charge=Math.max(0,this.charge-e*4))}},ef=60,tf=120,nf=2.5,rf=.45,af=class{constructor(e,t,n,r){this.camera=e,this.pitchObj=t,this.rootObj=n,this.hitObjects=r,this.ammo=1,this.magSize=1,this.reloading=!1,this._cooldown=0,this._triggerHeld=!1,this._lastTrigger=!1,this._swingTimer=0,this._swinging=!1,this._raycaster=new Lt,this._raycaster.layers.enable(1),this._raycaster.far=nf;let i=e.children.length;this._buildViewmodel(e),this._vmObjects=e.children.slice(i)}get energyColor(){return 65450}dispose(){for(let e of this._vmObjects)this.camera.remove(e),e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose();this._vmObjects=[]}setTrigger(e){this._lastTrigger=this._triggerHeld,this._triggerHeld=e}tryFire(){return!this._triggerHeld||this._lastTrigger||this._cooldown>0?null:(this._cooldown=rf,this._swinging=!0,this._swingTimer=.12,this._vm.position.z=-.45,this._vm.rotation.x=-.4,this._muzzleLight.intensity=5,this._doMeleeCheck())}startReload(){}get reloadProgress(){return 0}update(e){if(this._cooldown>0&&(this._cooldown-=e),this._swinging&&(this._swingTimer-=e,this._swingTimer<=0&&(this._swinging=!1,this._vm.position.z=-.35,this._vm.rotation.x=0)),this._bladeMat){let e=.7+Math.sin(performance.now()*.004)*.3;this._bladeMat.emissiveIntensity=e}this._muzzleLight.intensity>0&&(this._muzzleLight.intensity=Math.max(0,this._muzzleLight.intensity-e*30))}_buildViewmodel(e){let t=new P(.028,.022,.12),n=new j({color:2236979});this._vm=new z(t,n),this._vm.position.set(.13,-.11,-.35),e.add(this._vm);let r=new P(.012,.05,.014),i=new j({color:3359829}),a=new z(r,i);a.position.set(.13,-.11,-.3),e.add(a);let o=new P(.014,.008,.35);this._bladeMat=new j({color:65450,emissive:65450,emissiveIntensity:.9});let s=new z(o,this._bladeMat);s.position.set(.13,-.11,-.525),e.add(s);let c=new j({color:52360,emissive:52360,emissiveIntensity:.5});for(let t of[.007,-.007]){let n=new P(.004,.004,.35),r=new z(n,c);r.position.set(.13,-.11+t,-.525),e.add(r)}this._muzzleLight=new it(65450,1.2,2),this._muzzleLight.position.set(.13,-.11,-.52),e.add(this._muzzleLight)}_doMeleeCheck(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._raycaster.intersectObjects(this.hitObjects,!1).filter(e=>e.object.visible).filter(e=>!Rl(e.object.userData.dummy));if(e.length===0)return{hit:!1,slash:!0};let{object:t,point:n}=e[0],r=t.userData.dummy??null,i=t.userData.isHead===!0;return r?{hit:!0,isHeadshot:i,point:n,dummy:r,slash:!0,killed:r.takeDamage(i?tf:ef,i)}:{hit:!0,isHeadshot:!1,point:n,dummy:null,slash:!0}}},of=r((()=>{ArrayBuffer.isView||(ArrayBuffer.isView=e=>typeof e==`object`&&!!e&&e.buffer instanceof ArrayBuffer),typeof globalThis>`u`&&typeof window<`u`&&(window.globalThis=window),typeof FormData>`u`&&(globalThis.FormData=class{})})),sf=n({__addDisposableResource:()=>Ff,__assign:()=>zf,__asyncDelegator:()=>Df,__asyncGenerator:()=>Ef,__asyncValues:()=>Of,__await:()=>Tf,__awaiter:()=>_f,__classPrivateFieldGet:()=>Mf,__classPrivateFieldIn:()=>Pf,__classPrivateFieldSet:()=>Nf,__createBinding:()=>Bf,__decorate:()=>uf,__disposeResources:()=>If,__esDecorate:()=>ff,__exportStar:()=>yf,__extends:()=>cf,__generator:()=>vf,__importDefault:()=>jf,__importStar:()=>Af,__makeTemplateObject:()=>kf,__metadata:()=>gf,__param:()=>df,__propKey:()=>mf,__read:()=>xf,__rest:()=>lf,__rewriteRelativeImportExtension:()=>Lf,__runInitializers:()=>pf,__setFunctionName:()=>hf,__spread:()=>Sf,__spreadArray:()=>wf,__spreadArrays:()=>Cf,__values:()=>bf,default:()=>Wf});function cf(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Class extends value `+String(t)+` is not a constructor or null`);Rf(e,t);function n(){this.constructor=e}e.prototype=t===null?Object.create(t):(n.prototype=t.prototype,new n)}function lf(e,t){var n={};for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.indexOf(r)<0&&(n[r]=e[r]);if(e!=null&&typeof Object.getOwnPropertySymbols==`function`)for(var i=0,r=Object.getOwnPropertySymbols(e);i<r.length;i++)t.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(e,r[i])&&(n[r[i]]=e[r[i]]);return n}function uf(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}function df(e,t){return function(n,r){t(n,r,e)}}function ff(e,t,n,r,i,a){function o(e){if(e!==void 0&&typeof e!=`function`)throw TypeError(`Function expected`);return e}for(var s=r.kind,c=s===`getter`?`get`:s===`setter`?`set`:`value`,l=!t&&e?r.static?e:e.prototype:null,u=t||(l?Object.getOwnPropertyDescriptor(l,r.name):{}),d,f=!1,p=n.length-1;p>=0;p--){var m={};for(var h in r)m[h]=h===`access`?{}:r[h];for(var h in r.access)m.access[h]=r.access[h];m.addInitializer=function(e){if(f)throw TypeError(`Cannot add initializers after decoration has completed`);a.push(o(e||null))};var g=(0,n[p])(s===`accessor`?{get:u.get,set:u.set}:u[c],m);if(s===`accessor`){if(g===void 0)continue;if(typeof g!=`object`||!g)throw TypeError(`Object expected`);(d=o(g.get))&&(u.get=d),(d=o(g.set))&&(u.set=d),(d=o(g.init))&&i.unshift(d)}else(d=o(g))&&(s===`field`?i.unshift(d):u[c]=d)}l&&Object.defineProperty(l,r.name,u),f=!0}function pf(e,t,n){for(var r=arguments.length>2,i=0;i<t.length;i++)n=r?t[i].call(e,n):t[i].call(e);return r?n:void 0}function mf(e){return typeof e==`symbol`?e:`${e}`}function hf(e,t,n){return typeof t==`symbol`&&(t=t.description?`[${t.description}]`:``),Object.defineProperty(e,"name",{configurable:!0,value:n?`${n} ${t}`:t})}function gf(e,t){if(typeof Reflect==`object`&&typeof Reflect.metadata==`function`)return Reflect.metadata(e,t)}function _f(e,t,n,r){function i(e){return e instanceof n?e:new n(function(t){t(e)})}return new(n||=Promise)(function(n,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?n(e.value):i(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function vf(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o=Object.create((typeof Iterator==`function`?Iterator:Object).prototype);return o.next=s(0),o.throw=s(1),o.return=s(2),typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(s){if(r)throw TypeError(`Generator is already executing.`);for(;o&&(o=0,s[0]&&(n=0)),n;)try{if(r=1,i&&(a=s[0]&2?i.return:s[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,s[1])).done)return a;switch(i=0,a&&(s=[s[0]&2,a.value]),s[0]){case 0:case 1:a=s;break;case 4:return n.label++,{value:s[1],done:!1};case 5:n.label++,i=s[1],s=[0];continue;case 7:s=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(s[0]===6||s[0]===2)){n=0;continue}if(s[0]===3&&(!a||s[1]>a[0]&&s[1]<a[3])){n.label=s[1];break}if(s[0]===6&&n.label<a[1]){n.label=a[1],a=s;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(s);break}a[2]&&n.ops.pop(),n.trys.pop();continue}s=t.call(e,n)}catch(e){s=[6,e],i=0}finally{r=a=0}if(s[0]&5)throw s[1];return{value:s[0]?s[1]:void 0,done:!0}}}function yf(e,t){for(var n in e)n!=="default"&&!Object.prototype.hasOwnProperty.call(t,n)&&Bf(t,e,n)}function bf(e){var t=typeof Symbol==`function`&&Symbol.iterator,n=t&&e[t],r=0;if(n)return n.call(e);if(e&&typeof e.length==`number`)return{next:function(){return e&&r>=e.length&&(e=void 0),{value:e&&e[r++],done:!e}}};throw TypeError(t?`Object is not iterable.`:`Symbol.iterator is not defined.`)}function xf(e,t){var n=typeof Symbol==`function`&&e[Symbol.iterator];if(!n)return e;var r=n.call(e),i,a=[],o;try{for(;(t===void 0||t-->0)&&!(i=r.next()).done;)a.push(i.value)}catch(e){o={error:e}}finally{try{i&&!i.done&&(n=r.return)&&n.call(r)}finally{if(o)throw o.error}}return a}function Sf(){for(var e=[],t=0;t<arguments.length;t++)e=e.concat(xf(arguments[t]));return e}function Cf(){for(var e=0,t=0,n=arguments.length;t<n;t++)e+=arguments[t].length;for(var r=Array(e),i=0,t=0;t<n;t++)for(var a=arguments[t],o=0,s=a.length;o<s;o++,i++)r[i]=a[o];return r}function wf(e,t,n){if(n||arguments.length===2)for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}function Tf(e){return this instanceof Tf?(this.v=e,this):new Tf(e)}function Ef(e,t,n){if(!Symbol.asyncIterator)throw TypeError(`Symbol.asyncIterator is not defined.`);var r=n.apply(e,t||[]),i,a=[];return i=Object.create((typeof AsyncIterator==`function`?AsyncIterator:Object).prototype),s(`next`),s(`throw`),s(`return`,o),i[Symbol.asyncIterator]=function(){return this},i;function o(e){return function(t){return Promise.resolve(t).then(e,d)}}function s(e,t){r[e]&&(i[e]=function(t){return new Promise(function(n,r){a.push([e,t,n,r])>1||c(e,t)})},t&&(i[e]=t(i[e])))}function c(e,t){try{l(r[e](t))}catch(e){f(a[0][3],e)}}function l(e){e.value instanceof Tf?Promise.resolve(e.value.v).then(u,d):f(a[0][2],e)}function u(e){c(`next`,e)}function d(e){c(`throw`,e)}function f(e,t){e(t),a.shift(),a.length&&c(a[0][0],a[0][1])}}function Df(e){var t={},n;return r(`next`),r(`throw`,function(e){throw e}),r(`return`),t[Symbol.iterator]=function(){return this},t;function r(r,i){t[r]=e[r]?function(t){return(n=!n)?{value:Tf(e[r](t)),done:!1}:i?i(t):t}:i}}function Of(e){if(!Symbol.asyncIterator)throw TypeError(`Symbol.asyncIterator is not defined.`);var t=e[Symbol.asyncIterator],n;return t?t.call(e):(e=typeof bf==`function`?bf(e):e[Symbol.iterator](),n={},r(`next`),r(`throw`),r(`return`),n[Symbol.asyncIterator]=function(){return this},n);function r(t){n[t]=e[t]&&function(n){return new Promise(function(r,a){n=e[t](n),i(r,a,n.done,n.value)})}}function i(e,t,n,r){Promise.resolve(r).then(function(t){e({value:t,done:n})},t)}}function kf(e,t){return Object.defineProperty?Object.defineProperty(e,"raw",{value:t}):e.raw=t,e}function Af(e){if(e&&e.__esModule)return e;var t={};if(e!=null)for(var n=Hf(e),r=0;r<n.length;r++)n[r]!=="default"&&Bf(t,e,n[r]);return Vf(t,e),t}function jf(e){return e&&e.__esModule?e:{default:e}}function Mf(e,t,n,r){if(n===`a`&&!r)throw TypeError(`Private accessor was defined without a getter`);if(typeof t==`function`?e!==t||!r:!t.has(e))throw TypeError(`Cannot read private member from an object whose class did not declare it`);return n===`m`?r:n===`a`?r.call(e):r?r.value:t.get(e)}function Nf(e,t,n,r,i){if(r===`m`)throw TypeError(`Private method is not writable`);if(r===`a`&&!i)throw TypeError(`Private accessor was defined without a setter`);if(typeof t==`function`?e!==t||!i:!t.has(e))throw TypeError(`Cannot write private member to an object whose class did not declare it`);return r===`a`?i.call(e,n):i?i.value=n:t.set(e,n),n}function Pf(e,t){if(t===null||typeof t!=`object`&&typeof t!=`function`)throw TypeError(`Cannot use 'in' operator on non-object`);return typeof e==`function`?t===e:e.has(t)}function Ff(e,t,n){if(t!=null){if(typeof t!=`object`&&typeof t!=`function`)throw TypeError(`Object expected.`);var r,i;if(n){if(!Symbol.asyncDispose)throw TypeError(`Symbol.asyncDispose is not defined.`);r=t[Symbol.asyncDispose]}if(r===void 0){if(!Symbol.dispose)throw TypeError(`Symbol.dispose is not defined.`);r=t[Symbol.dispose],n&&(i=r)}if(typeof r!=`function`)throw TypeError(`Object not disposable.`);i&&(r=function(){try{i.call(this)}catch(e){return Promise.reject(e)}}),e.stack.push({value:t,dispose:r,async:n})}else n&&e.stack.push({async:!0});return t}function If(e){function t(t){e.error=e.hasError?new Uf(t,e.error,`An error was suppressed during disposal.`):t,e.hasError=!0}var n,r=0;function i(){for(;n=e.stack.pop();)try{if(!n.async&&r===1)return r=0,e.stack.push(n),Promise.resolve().then(i);if(n.dispose){var a=n.dispose.call(n.value);if(n.async)return r|=2,Promise.resolve(a).then(i,function(e){return t(e),i()})}else r|=1}catch(e){t(e)}if(r===1)return e.hasError?Promise.reject(e.error):Promise.resolve();if(e.hasError)throw e.error}return i()}function Lf(e,t){return typeof e==`string`&&/^\.\.?\//.test(e)?e.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i,function(e,n,r,i,a){return n?t?`.jsx`:`.js`:r&&(!i||!a)?e:r+i+`.`+a.toLowerCase()+`js`}):e}var Rf,zf,Bf,Vf,Hf,Uf,Wf,Gf=t((()=>{Rf=function(e,t){return Rf=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(e[n]=t[n])},Rf(e,t)},zf=function(){return zf=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n],t)Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e},zf.apply(this,arguments)},Bf=Object.create?(function(e,t,n,r){r===void 0&&(r=n);var i=Object.getOwnPropertyDescriptor(t,n);(!i||(`get`in i?!t.__esModule:i.writable||i.configurable))&&(i={enumerable:!0,get:function(){return t[n]}}),Object.defineProperty(e,r,i)}):(function(e,t,n,r){r===void 0&&(r=n),e[r]=t[n]}),Vf=Object.create?(function(e,t){Object.defineProperty(e,"default",{enumerable:!0,value:t})}):function(e,t){e.default=t},Hf=function(e){return Hf=Object.getOwnPropertyNames||function(e){var t=[];for(var n in e)Object.prototype.hasOwnProperty.call(e,n)&&(t[t.length]=n);return t},Hf(e)},Uf=typeof SuppressedError==`function`?SuppressedError:function(e,t,n){var r=Error(n);return r.name=`SuppressedError`,r.error=e,r.suppressed=t,r},Wf={__extends:cf,__assign:zf,__rest:lf,__decorate:uf,__param:df,__esDecorate:ff,__runInitializers:pf,__propKey:mf,__setFunctionName:hf,__metadata:gf,__awaiter:_f,__generator:vf,__createBinding:Bf,__exportStar:yf,__values:bf,__read:xf,__spread:Sf,__spreadArrays:Cf,__spreadArray:wf,__await:Tf,__asyncGenerator:Ef,__asyncDelegator:Df,__asyncValues:Of,__makeTemplateObject:kf,__importStar:Af,__importDefault:jf,__classPrivateFieldGet:Mf,__classPrivateFieldSet:Nf,__classPrivateFieldIn:Pf,__addDisposableResource:Ff,__disposeResources:If,__rewriteRelativeImportExtension:Lf}})),Kf=r((e=>{e.CloseCode=void 0,(function(e){e[e.CONSENTED=4e3]=`CONSENTED`,e[e.DEVMODE_RESTART=4010]=`DEVMODE_RESTART`})(e.CloseCode||={});var t=class extends Error{constructor(e,t){super(t),this.name=`ServerError`,this.code=e}};e.AbortError=class extends Error{constructor(e){super(e),this.name=`AbortError`}},e.ServerError=t})),qf=r(((e,t)=>{(function(n,r){typeof e==`object`&&t!==void 0?r(e):typeof define==`function`&&define.amd?define([`exports`],r):(n=typeof globalThis<`u`?globalThis:n||self,r(n.schema={}))})(e,(function(e){e.OPERATION=void 0,(function(e){e[e.ADD=128]=`ADD`,e[e.REPLACE=0]=`REPLACE`,e[e.DELETE=64]=`DELETE`,e[e.DELETE_AND_MOVE=96]=`DELETE_AND_MOVE`,e[e.MOVE_AND_ADD=160]=`MOVE_AND_ADD`,e[e.DELETE_AND_ADD=192]=`DELETE_AND_ADD`,e[e.CLEAR=10]=`CLEAR`,e[e.REVERSE=15]=`REVERSE`,e[e.MOVE=32]=`MOVE`,e[e.DELETE_BY_REFID=33]=`DELETE_BY_REFID`,e[e.ADD_BY_REFID=129]=`ADD_BY_REFID`})(e.OPERATION||={}),Symbol.metadata??=Symbol.for(`Symbol.metadata`);let t=`~track`,n=`~encoder`,r=`~decoder`,i=`~filter`,a=`~getByIndex`,o=`~deleteByIndex`,s=`~changes`,c=`~childType`,l=`~onEncodeEnd`,u=`~onDecodeEnd`,d=`~descriptors`,f=`~__numFields`,p=`~__refTypeFieldIndexes`,m=`~__viewFieldIndexes`,h=`$__fieldIndexesByViewTag`;try{new TextEncoder}catch{}let g=new ArrayBuffer(8),_=new Int32Array(g),v=new Float32Array(g),y=new Float64Array(g),b=new BigInt64Array(g),x=typeof Buffer<`u`&&Buffer.byteLength?Buffer.byteLength:function(e,t){for(var n=0,r=0,i=0,a=e.length;i<a;i++)n=e.charCodeAt(i),n<128?r+=1:n<2048?r+=2:n<55296||n>=57344?r+=3:(i++,r+=4);return r};function S(e,t,n){for(var r=0,i=0,a=t.length;i<a;i++)r=t.charCodeAt(i),r<128?e[n.offset++]=r:r<2048?(e[n.offset]=192|r>>6,e[n.offset+1]=128|r&63,n.offset+=2):r<55296||r>=57344?(e[n.offset]=224|r>>12,e[n.offset+1]=128|r>>6&63,e[n.offset+2]=128|r&63,n.offset+=3):(i++,r=65536+((r&1023)<<10|t.charCodeAt(i)&1023),e[n.offset]=240|r>>18,e[n.offset+1]=128|r>>12&63,e[n.offset+2]=128|r>>6&63,e[n.offset+3]=128|r&63,n.offset+=4)}function C(e,t,n){e[n.offset++]=t&255}function w(e,t,n){e[n.offset++]=t&255}function T(e,t,n){e[n.offset++]=t&255,e[n.offset++]=t>>8&255}function E(e,t,n){e[n.offset++]=t&255,e[n.offset++]=t>>8&255}function D(e,t,n){e[n.offset++]=t&255,e[n.offset++]=t>>8&255,e[n.offset++]=t>>16&255,e[n.offset++]=t>>24&255}function O(e,t,n){let r=t>>24,i=t>>16,a=t>>8,o=t;e[n.offset++]=o&255,e[n.offset++]=a&255,e[n.offset++]=i&255,e[n.offset++]=r&255}function ee(e,t,n){let r=Math.floor(t/2**32);O(e,t>>>0,n),O(e,r,n)}function k(e,t,n){let r=t/2**32|0;O(e,t>>>0,n),O(e,r,n)}function te(e,t,n){b[0]=BigInt.asIntN(64,t),D(e,_[0],n),D(e,_[1],n)}function ne(e,t,n){b[0]=BigInt.asIntN(64,t),D(e,_[0],n),D(e,_[1],n)}function re(e,t,n){v[0]=t,D(e,_[0],n)}function A(e,t,n){y[0]=t,D(e,_[0],n),D(e,_[1],n)}function ie(e,t,n){e[n.offset++]=+!!t}function ae(e,t,n){t||=``;let r=x(t,`utf8`),i=0;if(r<32)e[n.offset++]=r|160,i=1;else if(r<256)e[n.offset++]=217,e[n.offset++]=r%255,i=2;else if(r<65536)e[n.offset++]=218,E(e,r,n),i=3;else if(r<4294967296)e[n.offset++]=219,O(e,r,n),i=5;else throw Error(`String too long`);return S(e,t,n),i+r}function oe(e,t,n){return isNaN(t)?oe(e,0,n):isFinite(t)?t===(t|0)?t>=0?t<128?(e[n.offset++]=t&255,1):t<256?(e[n.offset++]=204,e[n.offset++]=t&255,2):t<65536?(e[n.offset++]=205,E(e,t,n),3):t<4294967296?(e[n.offset++]=206,O(e,t,n),5):(e[n.offset++]=207,k(e,t,n),9):t>=-32?(e[n.offset++]=224|t+32,1):t>=-128?(e[n.offset++]=208,C(e,t,n),2):t>=-32768?(e[n.offset++]=209,T(e,t,n),3):t>=-2147483648?(e[n.offset++]=210,D(e,t,n),5):(e[n.offset++]=211,ee(e,t,n),9):Math.abs(t)<=34028235e31&&(v[0]=t,Math.abs(Math.abs(v[0])-Math.abs(t))<1e-4)?(e[n.offset++]=202,re(e,t,n),5):(e[n.offset++]=203,A(e,t,n),9):oe(e,t>0?2**53-1:-(2**53-1),n)}let se={int8:C,uint8:w,int16:T,uint16:E,int32:D,uint32:O,int64:ee,uint64:k,bigint64:te,biguint64:ne,float32:re,float64:A,boolean:ie,string:ae,number:oe,utf8Write:S,utf8Length:x},ce=new ArrayBuffer(8),le=new Int32Array(ce),ue=new Float32Array(ce),de=new Float64Array(ce),fe=new BigUint64Array(ce),pe=new BigInt64Array(ce);function me(e,t,n){n>e.length-t.offset&&(n=e.length-t.offset);for(var r=``,i=0,a=t.offset,o=t.offset+n;a<o;a++){var s=e[a];if(!(s&128))r+=String.fromCharCode(s);else if((s&224)==192)r+=String.fromCharCode((s&31)<<6|e[++a]&63);else if((s&240)==224)r+=String.fromCharCode((s&15)<<12|(e[++a]&63)<<6|e[++a]&63);else if((s&248)==240)i=(s&7)<<18|(e[++a]&63)<<12|(e[++a]&63)<<6|e[++a]&63,i>=65536?(i-=65536,r+=String.fromCharCode((i>>>10)+55296,(i&1023)+56320)):r+=String.fromCharCode(i);else{console.error(`decode.utf8Read(): Invalid byte `+s+` at offset `+a+`. Skip to end of string: `+(t.offset+n));break}}return t.offset+=n,r}function he(e,t){return ge(e,t)<<24>>24}function ge(e,t){return e[t.offset++]}function _e(e,t){return ve(e,t)<<16>>16}function ve(e,t){return e[t.offset++]|e[t.offset++]<<8}function ye(e,t){return e[t.offset++]|e[t.offset++]<<8|e[t.offset++]<<16|e[t.offset++]<<24}function be(e,t){return ye(e,t)>>>0}function xe(e,t){return le[0]=ye(e,t),ue[0]}function Se(e,t){return le[0]=ye(e,t),le[1]=ye(e,t),de[0]}function Ce(e,t){let n=be(e,t);return ye(e,t)*2**32+n}function we(e,t){let n=be(e,t);return be(e,t)*2**32+n}function Te(e,t){return le[0]=ye(e,t),le[1]=ye(e,t),pe[0]}function Ee(e,t){return le[0]=ye(e,t),le[1]=ye(e,t),fe[0]}function De(e,t){return ge(e,t)>0}function Oe(e,t){let n=e[t.offset++],r;return n<192?r=n&31:n===217?r=ge(e,t):n===218?r=ve(e,t):n===219&&(r=be(e,t)),me(e,t,r)}function ke(e,t){let n=e[t.offset++];if(n<128)return n;if(n===202)return xe(e,t);if(n===203)return Se(e,t);if(n===204)return ge(e,t);if(n===205)return ve(e,t);if(n===206)return be(e,t);if(n===207)return we(e,t);if(n===208)return he(e,t);if(n===209)return _e(e,t);if(n===210)return ye(e,t);if(n===211)return Ce(e,t);if(n>223)return(255-n+1)*-1}function Ae(e,t){let n=e[t.offset];return n<192&&n>160||n===217||n===218||n===219}let j={utf8Read:me,int8:he,uint8:ge,int16:_e,uint16:ve,int32:ye,uint32:be,float32:xe,float64:Se,int64:Ce,uint64:we,bigint64:Te,biguint64:Ee,boolean:De,string:Oe,number:ke,stringCheck:Ae},je={},Me=new Map;function M(e,t){t.constructor&&(Me.set(t.constructor,e),je[e]=t),t.encode&&(se[e]=t.encode),t.decode&&(j[e]=t.decode)}function Ne(e){return je[e]}function Pe(e){for(let t in e)M(t,e[t]);return e=>ut(e)}class Fe{static{this.inheritedTypes=new Map}static{this.cachedContexts=new Map}static register(e){let t=Object.getPrototypeOf(e);if(t!==vt){let n=Fe.inheritedTypes.get(t);n||(n=new Set,Fe.inheritedTypes.set(t,n)),n.add(e)}}static cache(e){let t=Fe.cachedContexts.get(e);return t||(t=new Fe(e),Fe.cachedContexts.set(e,t)),t}constructor(e){this.types={},this.schemas=new Map,this.hasFilters=!1,this.parentFiltered={},e&&this.discoverTypes(e)}has(e){return this.schemas.has(e)}get(e){return this.types[e]}add(e,t=this.schemas.size){return!this.schemas.has(e)&&(this.types[t]=e,e[Symbol.metadata]===void 0&&P.initialize(e),this.schemas.set(e,t),!0)}getTypeId(e){return this.schemas.get(e)}discoverTypes(e,t,n,r){if(r&&this.registerFilteredByParent(e,t,n),!this.add(e))return;Fe.inheritedTypes.get(e)?.forEach(e=>{this.discoverTypes(e,t,n,r)});let i=e;for(;(i=Object.getPrototypeOf(i))&&i!==vt&&i!==Function.prototype;)this.discoverTypes(i);let a=e[Symbol.metadata]??={};a[m]&&(this.hasFilters=!0);for(let t in a){let n=t,i=a[n].type,o=a[n].tag!==void 0;if(typeof i!=`string`){if(typeof i==`function`)this.discoverTypes(i,e,n,r||o);else{let t=Object.values(i)[0];if(typeof t==`string`)continue;this.discoverTypes(t,e,n,r||o)}}}}registerFilteredByParent(e,t,n){let r=`${this.schemas.get(e)??this.schemas.size}`;t&&(r+=`-${this.schemas.get(t)}`),r+=`-${n}`,this.parentFiltered[r]=!0}debug(){let e=``;for(let t in this.parentFiltered){let n=t.split(`-`).map(Number),r=n.pop();e+=`
		`,e+=`${t}: ${n.reverse().map((e,t)=>{let n=this.types[e],i=n[Symbol.metadata],a=n.name;return t===0&&(a+=`[${i[r].name}]`),`${a}`}).join(` -> `)}`}return`TypeContext ->\n\tSchema types: ${this.schemas.size}\n\thasFilters: ${this.hasFilters}\n\tparentFiltered:${e}`}}function Ie(e){if(Array.isArray(e))return{array:Ie(e[0])};if(e.type!==void 0)return e.type;if(N(e))return Object.keys(e).every(t=>typeof e[t]==`string`)?`string`:`number`;if(typeof e==`object`&&e){let t=Object.keys(e).find(e=>je[e]!==void 0);if(t)return e[t]=Ie(e[t]),e}return e}function N(e){if(typeof e==`function`&&e[Symbol.metadata])return!1;let t=Object.keys(e),n=t.filter(e=>/\d+/.test(e));return!!(n.length>0&&n.length===t.length/2&&e[e[n[0]]]==n[0]||t.length>0&&t.every(t=>typeof e[t]==`string`&&e[t]===t))}let P={addField(e,t,n,r,i){if(t>64)throw Error(`Can't define field '${n}'.\nSchema instances may only have up to 64 fields.`);e[t]=Object.assign(e[t]||{},{type:Ie(r),index:t,name:n}),Object.defineProperty(e,d,{value:e[d]||{},enumerable:!1,configurable:!0}),i?(e[d][n]=i,e[d][`_${n}`]={value:void 0,writable:!0,enumerable:!1,configurable:!0}):e[d][n]={value:void 0,writable:!0,enumerable:!0,configurable:!0},Object.defineProperty(e,f,{value:t,enumerable:!1,configurable:!0}),Object.defineProperty(e,n,{value:t,enumerable:!1,configurable:!0}),typeof e[t].type!=`string`&&(e[p]===void 0&&Object.defineProperty(e,p,{value:[],enumerable:!1,configurable:!0}),e[p].push(t))},setTag(e,t,n){let r=e[t],i=e[r];i.tag=n,e[m]||(Object.defineProperty(e,m,{value:[],enumerable:!1,configurable:!0}),Object.defineProperty(e,h,{value:{},enumerable:!1,configurable:!0})),e[m].push(r),e[h][n]||(e[h][n]=[]),e[h][n].push(r)},setFields(e,i){let a=e.prototype.constructor;Fe.register(a);let o=Object.getPrototypeOf(a),s=o&&o[Symbol.metadata],c=P.initialize(a);a[t]||(a[t]=vt[t]),a[n]||(a[n]=vt[n]),a[r]||(a[r]=vt[r]),a.prototype.toJSON||(a.prototype.toJSON=vt.prototype.toJSON);let l=c[f]??(s&&s[f])??-1;l++;for(let e in i){let t=Ie(i[e]),n=typeof Object.keys(t)[0]==`string`&&Ne(Object.keys(t)[0]),r=n?Object.values(t)[0]:t;P.addField(c,l,e,t,dt(`_${e}`,l,r,n)),l++}return e},isDeprecated(e,t){return e[t].deprecated===!0},init(e){let t={};e[Symbol.metadata]=t,Object.defineProperty(t,f,{value:0,enumerable:!1,configurable:!0})},initialize(e){let t=Object.getPrototypeOf(e),n=t[Symbol.metadata],r=e[Symbol.metadata]??Object.create(null);return t!==vt&&r===n&&(r=Object.create(null),n&&(Object.setPrototypeOf(r,n),Object.defineProperty(r,f,{value:n[f],enumerable:!1,configurable:!0,writable:!0}),n[m]!==void 0&&(Object.defineProperty(r,m,{value:[...n[m]],enumerable:!1,configurable:!0,writable:!0}),Object.defineProperty(r,h,{value:{...n[h]},enumerable:!1,configurable:!0,writable:!0})),n[p]!==void 0&&Object.defineProperty(r,p,{value:[...n[p]],enumerable:!1,configurable:!0,writable:!0}),Object.defineProperty(r,d,{value:{...n[d]},enumerable:!1,configurable:!0,writable:!0}))),Object.defineProperty(e,Symbol.metadata,{value:r,writable:!1,configurable:!0}),r},isValidInstance(e){return e.constructor[Symbol.metadata]&&Object.prototype.hasOwnProperty.call(e.constructor[Symbol.metadata],f)},getFields(e){let t=e[Symbol.metadata],n={};for(let e=0;e<=t[f];e++)n[t[e].name]=t[e].type;return n},hasViewTagAtIndex(e,t){return e?.[m]?.includes(t)}};function F(e){return{indexes:{},operations:[],queueRootNode:e}}function I(){return{next:void 0,tail:void 0}}function Le(e,t){let n=e.indexes[t];n===void 0?e.indexes[t]=e.operations.push(t)-1:e.operations[n]=t}function Re(e,t){let n=e.indexes[t];n===void 0&&(n=Object.values(e.indexes).at(-1),t=Object.entries(e.indexes).find(([e,t])=>t===n)?.[0]),e.operations[n]=void 0,delete e.indexes[t]}class ze{constructor(e){this.isFiltered=!1,this.indexedOperations={},this.changes={indexes:{},operations:[]},this.allChanges={indexes:{},operations:[]},this.isNew=!0,this.ref=e,this.metadata=e.constructor[Symbol.metadata],this.metadata?.[m]&&(this.allFilteredChanges={indexes:{},operations:[]},this.filteredChanges={indexes:{},operations:[]})}setRoot(e){this.root=e;let t=this.root.add(this);this.checkIsFiltered(this.parent,this.parentIndex,t),t&&this.forEachChild((t,n)=>{t.root===e?e.add(t):t.setRoot(e)})}setParent(e,t,n){if(this.addParent(e,n),!t)return;let r=t.add(this);t!==this.root&&(this.root=t,this.checkIsFiltered(e,n,r)),r&&this.forEachChild((e,n)=>{e.root===t?(t.add(e),t.moveNextToParent(e)):e.setParent(this.ref,t,n)})}forEachChild(e){if(this.ref[c]){if(typeof this.ref[c]!=`string`)for(let[t,n]of this.ref.entries())n&&e(n[s],this.indexes?.[t]??t)}else for(let t of this.metadata?.[p]??[]){let n=this.metadata[t],r=this.ref[n.name];r&&e(r[s],t)}}operation(e){this.filteredChanges===void 0?(this.changes.operations.push(-e),this.root?.enqueueChangeTree(this,`changes`)):(this.filteredChanges.operations.push(-e),this.root?.enqueueChangeTree(this,`filteredChanges`))}change(t,n=e.OPERATION.ADD){let r=this.isFiltered||this.metadata?.[t]?.tag!==void 0,i=r?this.filteredChanges:this.changes,a=this.indexedOperations[t];if(!a||a===e.OPERATION.DELETE){let r=a&&a===e.OPERATION.DELETE?e.OPERATION.DELETE_AND_ADD:n;this.indexedOperations[t]=r}Le(i,t),r?(Le(this.allFilteredChanges,t),this.root&&(this.root.enqueueChangeTree(this,`filteredChanges`),this.root.enqueueChangeTree(this,`allFilteredChanges`))):(Le(this.allChanges,t),this.root?.enqueueChangeTree(this,`changes`))}shiftChangeIndexes(e){let t=this.isFiltered?this.filteredChanges:this.changes,n={},r={};for(let i in this.indexedOperations)n[Number(i)+e]=this.indexedOperations[i],r[Number(i)+e]=t.indexes[i];this.indexedOperations=n,t.indexes=r,t.operations=t.operations.map(t=>t+e)}shiftAllChangeIndexes(e,t=0){this.filteredChanges===void 0||this._shiftAllChangeIndexes(e,t,this.allFilteredChanges),this._shiftAllChangeIndexes(e,t,this.allChanges)}_shiftAllChangeIndexes(e,t=0,n){let r={},i=0;for(let e in n.indexes)r[i++]=n.indexes[e];n.indexes=r;for(let r=0;r<n.operations.length;r++){let i=n.operations[r];i>t&&(n.operations[r]=i+e)}}indexedOperation(e,t,n=e){this.indexedOperations[e]=t,this.filteredChanges===void 0?(Le(this.allChanges,n),Le(this.changes,e),this.root?.enqueueChangeTree(this,`changes`)):(Le(this.allFilteredChanges,n),Le(this.filteredChanges,e),this.root?.enqueueChangeTree(this,`filteredChanges`))}getType(e){return this.ref[c]||this.metadata[e].type}getChange(e){return this.indexedOperations[e]}getValue(e,t=!1){return this.ref[a](e,t)}delete(t,n,r=t){if(t===void 0){try{throw Error(`@colyseus/schema ${this.ref.constructor.name}: trying to delete non-existing index '${t}'`)}catch(e){console.warn(e)}return}let i=this.filteredChanges===void 0?this.changes:this.filteredChanges;this.indexedOperations[t]=n??e.OPERATION.DELETE,Le(i,t),Re(this.allChanges,r);let a=this.getValue(t);return a&&a[s]&&this.root?.remove(a[s]),this.filteredChanges===void 0?this.root?.enqueueChangeTree(this,`changes`):(Re(this.allFilteredChanges,r),this.root?.enqueueChangeTree(this,`filteredChanges`)),a}endEncode(e){this.indexedOperations={},this[e]=F(),this.ref[l]?.(),this.isNew=!1}discard(e=!1){this.ref[l]?.(),this.indexedOperations={},this.changes=F(this.changes.queueRootNode),this.filteredChanges!==void 0&&(this.filteredChanges=F(this.filteredChanges.queueRootNode)),e&&(this.allChanges=F(this.allChanges.queueRootNode),this.allFilteredChanges!==void 0&&(this.allFilteredChanges=F(this.allFilteredChanges.queueRootNode)))}discardAll(){let e=Object.keys(this.indexedOperations);for(let t=0,n=e.length;t<n;t++){let n=this.getValue(Number(e[t]));n&&n[s]&&n[s].discardAll()}this.discard()}get changed(){return Object.entries(this.indexedOperations).length>0}checkIsFiltered(e,t,n){this.root.types.hasFilters&&(this._checkFilteredByParent(e,t),this.filteredChanges!==void 0&&(this.root?.enqueueChangeTree(this,`filteredChanges`),n&&this.root?.enqueueChangeTree(this,`allFilteredChanges`))),this.isFiltered||(this.root?.enqueueChangeTree(this,`changes`),n&&this.root?.enqueueChangeTree(this,`allChanges`))}_checkFilteredByParent(e,t){if(!e)return;let n=P.isValidInstance(this.ref)?this.ref.constructor:this.ref[c],r,i=!P.isValidInstance(e);i?(r=e[s],e=r.parent,t=r.parentIndex):r=e[s];let a=e.constructor,o=`${this.root.types.getTypeId(n)}`;a&&(o+=`-${this.root.types.schemas.get(a)}`),o+=`-${t}`;let l=P.hasViewTagAtIndex(a?.[Symbol.metadata],t);this.isFiltered=e[s].isFiltered||this.root.types.parentFiltered[o]||l,this.isFiltered&&(this.isVisibilitySharedWithParent=r.isFiltered&&typeof n!=`string`&&!l&&i,this.filteredChanges||(this.filteredChanges=F(),this.allFilteredChanges=F()),this.changes.operations.length>0&&(this.changes.operations.forEach(e=>Le(this.filteredChanges,e)),this.allChanges.operations.forEach(e=>Le(this.allFilteredChanges,e)),this.changes=F(),this.allChanges=F()))}get parent(){return this.parentChain?.ref}get parentIndex(){return this.parentChain?.index}addParent(e,t){this.hasParent((t,n)=>t[s]===e[s])?this.parentChain.index=t:this.parentChain={ref:e,index:t,next:this.parentChain}}removeParent(e=this.parent){let t=this.parentChain,n=null;for(;t;){if(t.ref[s]===e[s])return n?n.next=t.next:this.parentChain=t.next,!0;n=t,t=t.next}return this.parentChain===void 0}findParent(e){let t=this.parentChain;for(;t;){if(e(t.ref,t.index))return t;t=t.next}}hasParent(e){return this.findParent(e)!==void 0}getAllParents(){let e=[],t=this.parentChain;for(;t;)e.push({ref:t.ref,index:t.index}),t=t.next;return e}}function Be(t,n,r,i,a,o){typeof r==`string`?se[r]?.(n,i,o):r[Symbol.metadata]===void 0?se.number(n,i[s].refId,o):(se.number(n,i[s].refId,o),(a&e.OPERATION.ADD)===e.OPERATION.ADD&&t.tryEncodeTypeId(n,r,i.constructor,o))}let Ve=function(t,n,r,i,a,o,s,c,l){if(n[o.offset++]=(i|a)&255,a===e.OPERATION.DELETE)return;let u=r.ref,d=l[i];Be(t,n,l[i].type,u[d.name],a,o)},He=function(t,n,r,i,o,s){if(n[s.offset++]=o&255,se.number(n,i,s),o===e.OPERATION.DELETE)return;let l=r.ref;if((o&e.OPERATION.ADD)===e.OPERATION.ADD&&typeof l.set==`function`){let e=r.ref.$indexes.get(i);se.string(n,e,s)}let u=l[c];Be(t,n,u,l[a](i),o,s)},Ue=function(t,n,r,i,a,o,c,l){let u=r.ref,d=l&&r.isFiltered&&typeof r.getType(i)!=`string`,f;if(d){let t=u.tmpItems[i];if(!t)return;f=t[s].refId,a===e.OPERATION.DELETE?a=e.OPERATION.DELETE_BY_REFID:a===e.OPERATION.ADD&&(a=e.OPERATION.ADD_BY_REFID)}else f=i;n[o.offset++]=a&255,se.number(n,f,o),a!==e.OPERATION.DELETE&&a!==e.OPERATION.DELETE_BY_REFID&&Be(t,n,r.getType(i),r.getValue(i,c),a,o)};function We(t,n,r,i,s,l,u,d){let f=t.root,p=r[a](i),m;if((n&e.OPERATION.DELETE)===e.OPERATION.DELETE){let t=f.refIds.get(p);t!==void 0&&f.removeRef(t),n!==e.OPERATION.DELETE_AND_ADD&&r[o](i),m=void 0}if(n!==e.OPERATION.DELETE){if(vt.is(s)){let r=j.number(l,u);if(m=f.refs.get(r),(n&e.OPERATION.ADD)===e.OPERATION.ADD){let i=t.getInstanceType(l,u,s);m||=t.createInstanceOfType(i),f.addRef(r,m,m!==p||n===e.OPERATION.DELETE_AND_ADD&&m===p)}}else if(typeof s==`string`)m=j[s](l,u);else{let t=Ne(Object.keys(s)[0]),r=j.number(l,u),i=f.refs.has(r)?p||f.refs.get(r):new t.constructor;if(m=i.clone(!0),m[c]=Object.values(s)[0],p){let t=f.refIds.get(p);if(t!==void 0&&r!==t){let n=p.entries(),r;for(;(r=n.next())&&!r.done;){let[n,i]=r.value;typeof i==`object`&&(t=f.refIds.get(i),f.removeRef(t)),d.push({ref:p,refId:t,op:e.OPERATION.DELETE,field:n,value:void 0,previousValue:i})}}}f.addRef(r,m,i!==p||n===e.OPERATION.DELETE_AND_ADD&&i===p)}}return{value:m,previousValue:p}}let Ge=function(e,t,n,r,i){let a=t[n.offset++],o=r.constructor[Symbol.metadata],s=a>>6<<6,c=a%(s||255),l=o[c];if(l===void 0)return console.warn(`@colyseus/schema: field not defined at`,{index:c,ref:r.constructor.name,metadata:o}),-1;let{value:u,previousValue:d}=We(e,s,r,c,l.type,t,n,i);u!=null&&(r[l.name]=u),d!==u&&i.push({ref:r,refId:e.currentRefId,op:s,field:l.name,value:u,previousValue:d})},Ke=function(t,n,r,i,a){let o=n[r.offset++];if(o===e.OPERATION.CLEAR){t.removeChildRefs(i,a),i.clear();return}let s=j.number(n,r),l=i[c],u;(o&e.OPERATION.ADD)===e.OPERATION.ADD?typeof i.set==`function`?(u=j.string(n,r),i.setIndex(s,u)):u=s:u=i.getIndex(s);let{value:d,previousValue:f}=We(t,o,i,s,l,n,r,a);if(d!=null){if(typeof i.set==`function`)i.$items.set(u,d);else if(typeof i.$setAt==`function`)i.$setAt(s,d,o);else if(typeof i.add==`function`){let e=i.add(d);typeof e==`number`&&i.setIndex(e,e)}}f!==d&&a.push({ref:i,refId:t.currentRefId,op:o,field:``,dynamicIndex:u,value:d,previousValue:f})},qe=function(t,n,r,i,a){let s=n[r.offset++],l;if(s===e.OPERATION.CLEAR){t.removeChildRefs(i,a),i.clear();return}if(s===e.OPERATION.REVERSE){i.reverse();return}if(s===e.OPERATION.DELETE_BY_REFID){let s=j.number(n,r),c=t.root.refs.get(s);l=i.findIndex(e=>e===c),i[o](l),a.push({ref:i,refId:t.currentRefId,op:e.OPERATION.DELETE,field:``,dynamicIndex:l,value:void 0,previousValue:c});return}if(s===e.OPERATION.ADD_BY_REFID){let e=j.number(n,r),a=t.root.refs.get(e);a&&(l=i.findIndex(e=>e===a)),(l===-1||l===void 0)&&(l=i.length)}else l=j.number(n,r);let u=i[c],d=l,{value:f,previousValue:p}=We(t,s,i,l,u,n,r,a);f!=null&&f!==p&&i.$setAt(l,f,s),p!==f&&a.push({ref:i,refId:t.currentRefId,op:s,field:``,dynamicIndex:d,value:f,previousValue:p})};class Je extends Error{}function Ye(e,t,n,r){let i,a=!1;switch(t){case`number`:case`int8`:case`uint8`:case`int16`:case`uint16`:case`int32`:case`uint32`:case`int64`:case`uint64`:case`float32`:case`float64`:i=`number`,isNaN(e)&&console.log(`trying to encode "NaN" in ${n.constructor.name}#${r}`);break;case`bigint64`:case`biguint64`:i=`bigint`;break;case`string`:i=`string`,a=!0;break;case`boolean`:return;default:return}if(typeof e!==i&&(!a||a&&e!==null)){let t=`'${JSON.stringify(e)}'${e&&e.constructor&&` (${e.constructor.name})`||``}`;throw new Je(`a '${i}' was expected, but ${t} was provided in ${n.constructor.name}#${r}`)}}function Xe(e,t,n,r){if(!(e instanceof t))throw new Je(`a '${t.name}' was expected, but '${e&&e.constructor.name}' was provided in ${n.constructor.name}#${r}`)}var Ze,Qe;let $e=(e,t)=>{let n=e.toString(),r=t.toString();return n<r?-1:+(n>r)};class et{static{this[Ze]=Ue}static{this[Qe]=qe}static[(Ze=n,Qe=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.isChangeTreeVisible(e.tmpItems[t]?.[s])}static is(e){return Array.isArray(e)||e.array!==void 0}static from(e){return new et(...Array.from(e))}constructor(...t){this.items=[],this.tmpItems=[],this.deletedIndexes={},this.isMovingItems=!1,Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0});let n=new Proxy(this,{get:(e,t)=>typeof t!=`symbol`&&!isNaN(t)?this.items[t]:Reflect.get(e,t),set:(t,n,r)=>{if(typeof n!=`symbol`&&!isNaN(n)){if(r==null)t.$deleteAt(n);else{if(r[s]){Xe(r,t[c],t,n);let i=t.items[n];t.isMovingItems?(i===void 0?r[s].isNew&&t[s].indexedOperation(Number(n),e.OPERATION.ADD):r[s].isNew?t[s].indexedOperation(Number(n),e.OPERATION.MOVE_AND_ADD):(t[s].getChange(Number(n))&e.OPERATION.DELETE)===e.OPERATION.DELETE?t[s].indexedOperation(Number(n),e.OPERATION.DELETE_AND_MOVE):t[s].indexedOperation(Number(n),e.OPERATION.MOVE),r[s].setParent(this,t[s].root,n)):t.$changeAt(Number(n),r),i!==void 0&&i[s].root?.remove(i[s])}else t.$changeAt(Number(n),r);t.items[n]=r,t.tmpItems[n]=r}return!0}return Reflect.set(t,n,r)},deleteProperty:(e,t)=>(typeof t==`number`?e.$deleteAt(t):delete e[t],!0),has:(e,t)=>typeof t!=`symbol`&&!isNaN(Number(t))?Reflect.has(this.items,t):Reflect.has(e,t)});return Object.defineProperty(this,s,{value:new ze(n),enumerable:!1,writable:!0}),t.length>0&&this.push(...t),n}set length(e){e===0?this.clear():e<this.items.length?this.splice(e,this.length-e):console.warn(`ArraySchema: can't set .length to a higher value than its length.`)}get length(){return this.items.length}push(...t){let n=this.tmpItems.length,r=this[s];for(let i=0,a=t.length;i<a;i++,n++){let a=t[i];if(a==null)return;typeof a==`object`&&this[c]&&Xe(a,this[c],this,i),r.indexedOperation(n,e.OPERATION.ADD,this.items.length),this.items.push(a),this.tmpItems.push(a),a[s]?.setParent(this,r.root,n)}return n}pop(){let e=-1;for(let t=this.tmpItems.length-1;t>=0;t--)if(this.deletedIndexes[t]!==!0){e=t;break}if(!(e<0))return this[s].delete(e,void 0,this.items.length-1),this.deletedIndexes[e]=!0,this.items.pop()}at(e){return e<0&&(e+=this.length),this.items[e]}$changeAt(t,n){if(n==null){console.error("ArraySchema items cannot be null nor undefined; Use `deleteAt(index)` instead.");return}if(this.items[t]===n)return;let r=this.items[t]===void 0?e.OPERATION.ADD:typeof n==`object`?e.OPERATION.DELETE_AND_ADD:e.OPERATION.REPLACE,i=this[s];i.change(t,r),n[s]?.setParent(this,i.root,t)}$deleteAt(e,t){this[s].delete(e,t)}$setAt(t,n,r){t===0&&r===e.OPERATION.ADD&&this.items[t]!==void 0?this.items.unshift(n):(r===e.OPERATION.DELETE_AND_MOVE&&this.items.splice(t,1),this.items[t]=n)}clear(){if(this.items.length===0)return;let t=this[s];t.forEachChild((e,n)=>{t.root?.remove(e)}),t.discard(!0),t.operation(e.OPERATION.CLEAR),this.items.length=0,this.tmpItems.length=0}concat(...e){return new et(...this.items.concat(...e))}join(e){return this.items.join(e)}reverse(){return this[s].operation(e.OPERATION.REVERSE),this.items.reverse(),this.tmpItems.reverse(),this}shift(){if(this.items.length===0)return;let t=this[s],n=this.tmpItems.findIndex(e=>e===this.items[0]),r=this.items.findIndex(e=>e===this.items[0]);return t.delete(n,e.OPERATION.DELETE,r),t.shiftAllChangeIndexes(-1,r),this.deletedIndexes[n]=!0,this.items.shift()}slice(e,t){let n=new et;return n.push(...this.items.slice(e,t)),n}sort(t=$e){this.isMovingItems=!0;let n=this[s];return this.items.sort(t).forEach((t,r)=>n.change(r,e.OPERATION.REPLACE)),this.tmpItems.sort(t),this.isMovingItems=!1,this}splice(t,n,...r){let i=this[s],a=this.items.length,o=this.tmpItems.length,c=r.length,l=[];for(let e=0;e<o;e++)this.deletedIndexes[e]!==!0&&l.push(e);if(a>t){n===void 0&&(n=a-t);for(let r=t;r<t+n;r++){let t=l[r];i.delete(t,e.OPERATION.DELETE),this.deletedIndexes[t]=!0}}else n=0;if(c>0){if(c>n)throw console.error(`Inserting more elements than deleting during ArraySchema#splice()`),Error(`ArraySchema#splice(): insertCount must be equal or lower than deleteCount.`);for(let n=0;n<c;n++){let o=(l[t]??a)+n;i.indexedOperation(o,this.deletedIndexes[o]?e.OPERATION.DELETE_AND_ADD:e.OPERATION.ADD),r[n][s]?.setParent(this,i.root,o)}}return n>c&&i.shiftAllChangeIndexes(-(n-c),l[t+c]),i.filteredChanges===void 0?i.root?.enqueueChangeTree(i,`changes`):i.root?.enqueueChangeTree(i,`filteredChanges`),this.items.splice(t,n,...r)}unshift(...t){let n=this[s];return n.shiftChangeIndexes(t.length),n.isFiltered?Le(n.filteredChanges,this.items.length):Le(n.allChanges,this.items.length),t.forEach((t,r)=>{n.change(r,e.OPERATION.ADD)}),this.tmpItems.unshift(...t),this.items.unshift(...t)}indexOf(e,t){return this.items.indexOf(e,t)}lastIndexOf(e,t=this.length-1){return this.items.lastIndexOf(e,t)}every(e,t){return this.items.every(e,t)}some(e,t){return this.items.some(e,t)}forEach(e,t){return this.items.forEach(e,t)}map(e,t){return this.items.map(e,t)}filter(e,t){return this.items.filter(e,t)}reduce(e,t){return this.items.reduce(e,t)}reduceRight(e,t){return this.items.reduceRight(e,t)}find(e,t){return this.items.find(e,t)}findIndex(e,t){return this.items.findIndex(e,t)}fill(e,t,n){throw Error(`ArraySchema#fill() not implemented`)}copyWithin(e,t,n){throw Error(`ArraySchema#copyWithin() not implemented`)}toString(){return this.items.toString()}toLocaleString(){return this.items.toLocaleString()}[Symbol.iterator](){return this.items[Symbol.iterator]()}static get[Symbol.species](){return et}entries(){return this.items.entries()}keys(){return this.items.keys()}values(){return this.items.values()}includes(e,t){return this.items.includes(e,t)}flatMap(e,t){throw Error(`ArraySchema#flatMap() is not supported.`)}flat(e){throw Error(`ArraySchema#flat() is not supported.`)}findLast(){return this.items.findLast.apply(this.items,arguments)}findLastIndex(...e){return this.items.findLastIndex.apply(this.items,arguments)}with(e,t){let n=this.items.slice();return e<0&&(e+=this.length),n[e]=t,new et(...n)}toReversed(){return this.items.slice().reverse()}toSorted(e){return this.items.slice().sort(e)}toSpliced(e,t,...n){return this.items.toSpliced.apply(copy,arguments)}shuffle(){return this.move(e=>{let t=this.items.length;for(;t!=0;){let e=Math.floor(Math.random()*t);t--,[this[t],this[e]]=[this[e],this[t]]}})}move(e){return this.isMovingItems=!0,e(this),this.isMovingItems=!1,this}[a](e,t=!1){return t||this.deletedIndexes[e]?this.items[e]:this.tmpItems[e]||this.items[e]}[o](e){this.items[e]=void 0,this.tmpItems[e]=void 0}[l](){this.tmpItems=this.items.slice(),this.deletedIndexes={}}[u](){this.items=this.items.filter(e=>e!==void 0),this.tmpItems=this.items.slice()}toArray(){return this.items.slice(0)}toJSON(){return this.toArray().map(e=>typeof e.toJSON==`function`?e.toJSON():e)}clone(e){let t;return e?(t=new et,t.push(...this.items)):t=new et(...this.map(e=>e[s]?e.clone():e)),t}}M(`array`,{constructor:et});var tt,nt;class rt{static{this[tt]=He}static{this[nt]=Ke}static[(tt=n,nt=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.isChangeTreeVisible((e[a](t)??e.deletedItems[t])[s])}static is(e){return e.map!==void 0}constructor(e){this.$items=new Map,this.$indexes=new Map,this.deletedItems={};let t=new ze(this);if(t.indexes={},Object.defineProperty(this,s,{value:t,enumerable:!1,writable:!0}),e){if(e instanceof Map||e instanceof rt)e.forEach((e,t)=>this.set(t,e));else for(let t in e)this.set(t,e[t])}Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0})}[Symbol.iterator](){return this.$items[Symbol.iterator]()}get[Symbol.toStringTag](){return this.$items[Symbol.toStringTag]}static get[Symbol.species](){return rt}set(t,n){if(n==null)throw Error(`MapSchema#set('${t}', ${n}): trying to set ${n} value on '${t}'.`);typeof n==`object`&&this[c]&&Xe(n,this[c],this,t),t=t.toString();let r=this[s],i=n[s]!==void 0,a,o;if(r.indexes[t]!==void 0){a=r.indexes[t],o=e.OPERATION.REPLACE;let c=this.$items.get(t);if(c===n)return;i&&(o=e.OPERATION.DELETE_AND_ADD,c!==void 0&&c[s].root?.remove(c[s])),this.deletedItems[a]&&delete this.deletedItems[a]}else a=r.indexes[f]??0,o=e.OPERATION.ADD,this.$indexes.set(a,t),r.indexes[t]=a,r.indexes[f]=a+1;return this.$items.set(t,n),r.change(a,o),i&&n[s].setParent(this,r.root,a),this}get(e){return this.$items.get(e)}delete(e){if(!this.$items.has(e))return!1;let t=this[s].indexes[e];return this.deletedItems[t]=this[s].delete(t),this.$items.delete(e)}clear(){let t=this[s];t.discard(!0),t.indexes={},t.forEachChild((e,n)=>{t.root?.remove(e)}),this.$indexes.clear(),this.$items.clear(),t.operation(e.OPERATION.CLEAR)}has(e){return this.$items.has(e)}forEach(e){this.$items.forEach(e)}entries(){return this.$items.entries()}keys(){return this.$items.keys()}values(){return this.$items.values()}get size(){return this.$items.size}setIndex(e,t){this.$indexes.set(e,t)}getIndex(e){return this.$indexes.get(e)}[a](e){return this.$items.get(this.$indexes.get(e))}[o](e){let t=this.$indexes.get(e);this.$items.delete(t),this.$indexes.delete(e)}[l](){let e=this[s];for(let t in this.deletedItems){let n=parseInt(t),r=this.$indexes.get(n);delete e.indexes[r],this.$indexes.delete(n)}this.deletedItems={}}toJSON(){let e={};return this.forEach((t,n)=>{e[n]=typeof t.toJSON==`function`?t.toJSON():t}),e}clone(e){let t;return e?t=Object.assign(new rt,this):(t=new rt,this.forEach((e,n)=>{e[s]?t.set(n,e.clone()):t.set(n,e)})),t}}M(`map`,{constructor:rt});var it,at;class ot{static{this[it]=He}static{this[at]=Ke}static[(it=n,at=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.isChangeTreeVisible((e[a](t)??e.deletedItems[t])[s])}static is(e){return e.collection!==void 0}constructor(e){this.$items=new Map,this.$indexes=new Map,this.deletedItems={},this.$refId=0,this[s]=new ze(this),this[s].indexes={},e&&e.forEach(e=>this.add(e)),Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0})}add(e){let t=this.$refId++;return e[s]!==void 0&&e[s].setParent(this,this[s].root,t),this[s].indexes[t]=t,this.$indexes.set(t,t),this.$items.set(t,e),this[s].change(t),t}at(e){let t=Array.from(this.$items.keys())[e];return this.$items.get(t)}entries(){return this.$items.entries()}delete(e){let t=this.$items.entries(),n,r;for(;(r=t.next())&&!r.done;)if(e===r.value[1]){n=r.value[0];break}return n!==void 0&&(this.deletedItems[n]=this[s].delete(n),this.$indexes.delete(n),this.$items.delete(n))}clear(){let t=this[s];t.discard(!0),t.indexes={},t.forEachChild((e,n)=>{t.root?.remove(e)}),this.$indexes.clear(),this.$items.clear(),t.operation(e.OPERATION.CLEAR)}has(e){return Array.from(this.$items.values()).some(t=>t===e)}forEach(e){this.$items.forEach((t,n,r)=>e(t,n,this))}values(){return this.$items.values()}get size(){return this.$items.size}[Symbol.iterator](){return this.$items.values()}setIndex(e,t){this.$indexes.set(e,t)}getIndex(e){return this.$indexes.get(e)}[a](e){return this.$items.get(this.$indexes.get(e))}[o](e){let t=this.$indexes.get(e);this.$items.delete(t),this.$indexes.delete(e)}[l](){this.deletedItems={}}toArray(){return Array.from(this.$items.values())}toJSON(){let e=[];return this.forEach((t,n)=>{e.push(typeof t.toJSON==`function`?t.toJSON():t)}),e}clone(e){let t;return e?t=Object.assign(new ot,this):(t=new ot,this.forEach(e=>{e[s]?t.add(e.clone()):t.add(e)})),t}}M(`collection`,{constructor:ot});var st,ct;class L{static{this[st]=He}static{this[ct]=Ke}static[(st=n,ct=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.visible.has((e[a](t)??e.deletedItems[t])[s])}static is(e){return e.set!==void 0}constructor(e){this.$items=new Map,this.$indexes=new Map,this.deletedItems={},this.$refId=0,this[s]=new ze(this),this[s].indexes={},e&&e.forEach(e=>this.add(e)),Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0})}add(t){if(this.has(t))return!1;let n=this.$refId++;t[s]!==void 0&&t[s].setParent(this,this[s].root,n);let r=this[s].indexes[n]?.op??e.OPERATION.ADD;return this[s].indexes[n]=n,this.$indexes.set(n,n),this.$items.set(n,t),this[s].change(n,r),n}entries(){return this.$items.entries()}delete(e){let t=this.$items.entries(),n,r;for(;(r=t.next())&&!r.done;)if(e===r.value[1]){n=r.value[0];break}return n!==void 0&&(this.deletedItems[n]=this[s].delete(n),this.$indexes.delete(n),this.$items.delete(n))}clear(){let t=this[s];t.discard(!0),t.indexes={},this.$indexes.clear(),this.$items.clear(),t.operation(e.OPERATION.CLEAR)}has(e){let t=this.$items.values(),n=!1,r;for(;(r=t.next())&&!r.done;)if(e===r.value){n=!0;break}return n}forEach(e){this.$items.forEach((t,n,r)=>e(t,n,this))}values(){return this.$items.values()}get size(){return this.$items.size}[Symbol.iterator](){return this.$items.values()}setIndex(e,t){this.$indexes.set(e,t)}getIndex(e){return this.$indexes.get(e)}[a](e){return this.$items.get(this.$indexes.get(e))}[o](e){let t=this.$indexes.get(e);this.$items.delete(t),this.$indexes.delete(e)}[l](){this.deletedItems={}}toArray(){return Array.from(this.$items.values())}toJSON(){let e=[];return this.forEach((t,n)=>{e.push(typeof t.toJSON==`function`?t.toJSON():t)}),e}clone(e){let t;return e?t=Object.assign(new L,this):(t=new L,this.forEach(e=>{e[s]?t.add(e.clone()):t.add(e)})),t}}M(`set`,{constructor:L});function lt(e){return Fe.register(e),e}function R(e=-1){return function(t,n){let r=t.constructor,i=Object.getPrototypeOf(r)[Symbol.metadata],a=r[Symbol.metadata]??=Object.assign({},r[Symbol.metadata],i??Object.create(null));P.setTag(a,n,e)}}function ut(e,t){return function(n,r){let i=n.constructor;if(!e)throw Error(`${i.name}: @type() reference provided for "${r}" is undefined. Make sure you don't have any circular dependencies.`);e=Ie(e),Fe.register(i);let a=Object.getPrototypeOf(i)[Symbol.metadata],o=P.initialize(i),s=o[r];if(o[s]!==void 0){if(o[s].deprecated)return;if(o[s].type!==void 0)try{throw Error(`@colyseus/schema: Duplicate '${r}' definition on '${i.name}'.\nCheck @type() annotation`)}catch(e){let t=e.stack.split(`
`)[4].trim();throw Error(`${e.message} ${t}`)}}else s=o[f]??(a&&a[f])??-1,s++;if(t&&t.manual)P.addField(o,s,r,e,{enumerable:!0,configurable:!0,writable:!0});else{let t=typeof Object.keys(e)[0]==`string`&&Ne(Object.keys(e)[0]),n=t?Object.values(e)[0]:e;P.addField(o,s,r,e,dt(`_${r}`,s,n,t))}}}function dt(n,r,i,a){return{get:function(){return this[n]},set:function(o){let l=this[n]??void 0;if(o!==l){if(o!=null){a?(a.constructor===et&&!(o instanceof et)&&(o=new et(...o)),a.constructor===rt&&!(o instanceof rt)&&(o=new rt(o)),o[c]=i):typeof i==`string`?Ye(o,i,this,n.substring(1)):Xe(o,i,this,n.substring(1));let u=this[s];l!==void 0&&l[s]?(u.root?.remove(l[s]),this.constructor[t](u,r,e.OPERATION.DELETE_AND_ADD)):this.constructor[t](u,r,e.OPERATION.ADD),o[s]?.setParent(this,u.root,r)}else l!==void 0&&this[s].delete(r);this[n]=o}},enumerable:!0,configurable:!0}}function ft(e=!0){return function(t,n){let r=t.constructor,i=Object.getPrototypeOf(r)[Symbol.metadata],a=r[Symbol.metadata]??=Object.assign({},r[Symbol.metadata],i??Object.create(null)),o=a[n];a[o].deprecated=!0,e&&(a[d]??={},a[d][n]={get:function(){throw Error(`${n} is deprecated.`)},set:function(e){},enumerable:!1,configurable:!0}),Object.defineProperty(a,o,{value:a[o],enumerable:!1,configurable:!0})}}function pt(e,t,n){for(let r in t)ut(t[r],n)(e.prototype,r);return e}function mt(e,t,n=vt){let r={},i={},a={},o={};for(let t in e){let n=e[t];typeof n==`object`?(n.view!==void 0&&(o[t]=typeof n.view==`boolean`?-1:n.view),r[t]=Ie(n),Object.prototype.hasOwnProperty.call(n,`default`)?a[t]=n.default:Array.isArray(n)||n.array!==void 0?a[t]=new et:n.map===void 0?n.collection===void 0?n.set===void 0?n.type!==void 0&&vt.is(n.type)&&(!n.type.prototype.initialize||n.type.prototype.initialize.length===0)&&(a[t]=new n.type):a[t]=new L:a[t]=new ot:a[t]=new rt):typeof n==`function`?vt.is(n)?((!n.prototype.initialize||n.prototype.initialize.length===0)&&(a[t]=new n),r[t]=Ie(n)):i[t]=n:r[t]=Ie(n)}let s=()=>{let e={};for(let t in a){let n=a[t];e[t]=n&&typeof n.clone==`function`?n.clone():n}return e},c=e=>{let t=Object.keys(r),n={};for(let r in e)t.includes(r)||(n[r]=e[r]);return n},l=P.setFields(class extends n{constructor(...e){i.initialize&&typeof i.initialize==`function`?(super(Object.assign({},s(),c(e[0]||{}))),new.target===l&&i.initialize.apply(this,e)):super(Object.assign({},s(),e[0]||{}))}},r);l._getDefaultValues=s,Object.assign(l.prototype,i);for(let e in o)R(o[e])(l.prototype,e);return t&&Object.defineProperty(l,"name",{value:t}),l.extends=(e,t)=>mt(e,t,l),l}function ht(e){return Array(e).fill(0).map((t,n)=>n===e-1?`└─ `:`   `).join(``)}function z(t){let n=t[s].root,r={ops:{},refs:[]},i=n.changes.next;for(;i;){let t=i.changeTree;if(t===void 0){i=i.next;continue}let n=t.indexedOperations;r.refs.push(`refId#${t.refId}`);for(let t in n){let i=n[t],a=e.OPERATION[i];r.ops[a]||(r.ops[a]=0),r.ops[e.OPERATION[i]]++}i=i.next}return r}var gt,_t;class vt{static{this[gt]=Ve}static{this[_t]=Ge}static initialize(e){Object.defineProperty(e,s,{value:new ze(e),enumerable:!1,writable:!0}),Object.defineProperties(e,e.constructor[Symbol.metadata]?.[d]||{})}static is(e){return typeof e[Symbol.metadata]==`object`}static[(gt=n,_t=r,t)](t,n,r=e.OPERATION.ADD){t.change(n,r)}static[i](e,t,n){let r=e.constructor[Symbol.metadata][t]?.tag;if(n===void 0)return r===void 0;if(r===void 0)return!0;if(r===-1)return n.isChangeTreeVisible(e[s]);{let t=n.tags?.get(e[s]);return t&&t.has(r)}}constructor(e){vt.initialize(this),e&&Object.assign(this,e)}assign(e){return Object.assign(this,e),this}setDirty(e,t){let n=this.constructor[Symbol.metadata];this[s].change(n[n[e]].index,t)}clone(){let e=Object.create(this.constructor.prototype);vt.initialize(e);let t=this.constructor[Symbol.metadata];for(let n in t){let r=t[n].name;e[r]=typeof this[r]==`object`&&typeof this[r]?.clone==`function`?this[r].clone():this[r]}return e}toJSON(){let e={},t=this.constructor[Symbol.metadata];for(let n in t){let r=t[n],i=r.name;!r.deprecated&&this[i]!==null&&this[i]!==void 0&&(e[i]=typeof this[i].toJSON==`function`?this[i].toJSON():this[i])}return e}discardAllChanges(){this[s].discardAll()}[a](e){let t=this.constructor[Symbol.metadata];return this[t[e].name]}[o](e){let t=this.constructor[Symbol.metadata];this[t[e].name]=void 0}static debugRefIds(e,t=!1,n=0,r,i=``){let a=t?` - ${JSON.stringify(e.toJSON())}`:``,o=e[s],c=r?r.root.refIds.get(e):o.refId,l=r?r.root:o.root,u=l?.refCount?.[c]>1?` [×${l.refCount[c]}]`:``,d=`${ht(n)}${i}${e.constructor.name} (refId: ${c})${u}${a}\n`;return o.forEachChild((i,a)=>{let o=a;typeof a==`number`&&e.$indexes&&(o=e.$indexes.get(a)??a);let s=e.forEach!==void 0&&o!==void 0?`["${o}"]: `:``;d+=this.debugRefIds(i.ref,t,n+1,r,s)}),d}static debugRefIdEncodingOrder(e,t=`allChanges`){let n=[],r=e[s].root[t].next;for(;r;)r.changeTree&&n.push(r.changeTree.refId),r=r.next;return n}static debugRefIdsFromDecoder(e){return this.debugRefIds(e.state,!1,0,e)}static debugChanges(t,n=!1){let r=t[s],i=n?r.allChanges:r.changes,a=n?`allChanges`:`changes`,o=`${t.constructor.name} (${r.refId}) -> .${a}:\n`;function c(t){t.operations.filter(e=>e).forEach(t=>{let i=r.indexedOperations[t];o+=`- [${t}]: ${e.OPERATION[i]} (${JSON.stringify(r.getValue(Number(t),n))})\n`})}return c(i),!n&&r.filteredChanges&&r.filteredChanges.operations.filter(e=>e).length>0&&(o+=`${t.constructor.name} (${r.refId}) -> .filteredChanges:\n`,c(r.filteredChanges)),n&&r.allFilteredChanges&&r.allFilteredChanges.operations.filter(e=>e).length>0&&(o+=`${t.constructor.name} (${r.refId}) -> .allFilteredChanges:\n`,c(r.allFilteredChanges)),o}static debugChangesDeep(t,n=`changes`){let r=``,i=t[s],a=i.root,o=new Map,c=[],l=0;for(let[e,r]of Object.entries(a[n])){let n=a.changeTrees[e];if(!n)continue;let u=!1,d=[],f=n.parent?.[s];if(n===i)u=!0;else for(;f!==void 0;){if(d.push(f),f.ref===t){u=!0;break}f=f.parent?.[s]}u&&(c.push(n.refId),l+=Object.keys(r).length,o.set(n,d.reverse()))}r+=`---
`,r+=`root refId: ${i.refId}\n`,r+=`Total instances: ${c.length} (refIds: ${c.join(`, `)})\n`,r+=`Total changes: ${l}\n`,r+=`---
`;let u=new WeakSet;for(let[t,n]of o.entries()){n.forEach((e,t)=>{u.has(e)||(r+=`${ht(t)}${e.ref.constructor.name} (refId: ${e.refId})\n`,u.add(e))});let i=t.indexedOperations,a=n.length,o=ht(a),s=a>0?`(${t.parentIndex}) `:``;r+=`${o}${s}${t.ref.constructor.name} (refId: ${t.refId}) - changes: ${Object.keys(i).length}\n`;for(let t in i){let n=i[t];r+=`${ht(a+1)}${e.OPERATION[n]}: ${t}\n`}}return`${r}`}}function yt(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}class bt{constructor(e){this.types=e,this.nextUniqueId=0,this.refCount={},this.changeTrees={},this.allChanges=I(),this.allFilteredChanges=I(),this.changes=I(),this.filteredChanges=I()}getNextUniqueId(){return this.nextUniqueId++}add(t){t.refId===void 0&&(t.refId=this.getNextUniqueId());let n=this.changeTrees[t.refId]===void 0;n&&(this.changeTrees[t.refId]=t);let r=this.refCount[t.refId];if(r===0){let n=t.allChanges.operations,r=n.length;for(;r--;)t.indexedOperations[n[r]]=e.OPERATION.ADD,Le(t.changes,r)}return this.refCount[t.refId]=(r||0)+1,n}remove(e){let t=this.refCount[e.refId]-1;return t<=0?(e.root=void 0,delete this.changeTrees[e.refId],this.removeChangeFromChangeSet(`allChanges`,e),this.removeChangeFromChangeSet(`changes`,e),e.filteredChanges&&(this.removeChangeFromChangeSet(`allFilteredChanges`,e),this.removeChangeFromChangeSet(`filteredChanges`,e)),this.refCount[e.refId]=0,e.forEachChild((t,n)=>{t.removeParent(e.ref)&&(t.parentChain===void 0||t.parentChain&&this.refCount[t.refId]>0?this.remove(t):t.parentChain&&this.moveNextToParent(t))})):(this.refCount[e.refId]=t,this.recursivelyMoveNextToParent(e)),t}recursivelyMoveNextToParent(e){this.moveNextToParent(e),e.forEachChild((e,t)=>this.recursivelyMoveNextToParent(e))}moveNextToParent(e){e.filteredChanges?(this.moveNextToParentInChangeTreeList(`filteredChanges`,e),this.moveNextToParentInChangeTreeList(`allFilteredChanges`,e)):(this.moveNextToParentInChangeTreeList(`changes`,e),this.moveNextToParentInChangeTreeList(`allChanges`,e))}moveNextToParentInChangeTreeList(e,t){let n=this[e],r=t[e].queueRootNode;if(!r)return;let i=t.parent;if(!i||!i[s])return;let a=i[s][e]?.queueRootNode;if(!a||a===r)return;let o=a.position;r.position>o||(r.prev?r.prev.next=r.next:n.next=r.next,r.next?r.next.prev=r.prev:n.tail=r.prev,r.prev=a,r.next=a.next,a.next?a.next.prev=r:n.tail=r,a.next=r,this.updatePositionsAfterMove(n,r,o+1))}enqueueChangeTree(e,t,n=e[t].queueRootNode){n||(e[t].queueRootNode=this.addToChangeTreeList(this[t],e))}addToChangeTreeList(e,t){let n={changeTree:t,next:void 0,prev:void 0,position:e.tail?e.tail.position+1:0};return e.next?(n.prev=e.tail,e.tail.next=n,e.tail=n):(e.next=n,e.tail=n),n}updatePositionsAfterRemoval(e,t){let n=e.next,r=0;for(;n;)r>=t&&(n.position=r),n=n.next,r++}updatePositionsAfterMove(e,t,n){let r=e.next,i=0;for(;r;)r.position=i,r=r.next,i++}removeChangeFromChangeSet(e,t){let n=this[e],r=t[e].queueRootNode;if(r&&r.changeTree===t){let i=r.position;return r.prev?r.prev.next=r.next:n.next=r.next,r.next?r.next.prev=r.prev:n.tail=r.prev,this.updatePositionsAfterRemoval(n,i),t[e].queueRootNode=void 0,!0}return!1}}class xt{static{this.BUFFER_SIZE=typeof Buffer<`u`&&Buffer.poolSize||8192}constructor(e){this.sharedBuffer=Buffer.allocUnsafe(xt.BUFFER_SIZE),this.context=Fe.cache(e.constructor),this.root=new bt(this.context),this.setState(e)}setState(e){this.state=e,this.state[s].setRoot(this.root)}encode(t={offset:0},r,a=this.sharedBuffer,o=`changes`,c=o===`allChanges`,l=t.offset){let u=r!==void 0,d=this.state[s],f=this.root[o];for(;f=f.next;){let s=f.changeTree;if(u){if(!r.isChangeTreeVisible(s)){r.invisible.add(s);continue}r.invisible.delete(s)}let p=s[o],m=s.ref,h=p.operations.length;if(h===0)continue;let g=m.constructor,_=g[n],v=g[i],y=g[Symbol.metadata];(u||t.offset>l||s!==d)&&(a[t.offset++]=255,se.number(a,s.refId,t));for(let n=0;n<h;n++){let i=p.operations[n];if(i<0){a[t.offset++]=Math.abs(i)&255;continue}let o=c?e.OPERATION.ADD:s.indexedOperations[i];i===void 0||o===void 0||v&&!v(m,i,r)||_(this,a,s,i,o,t,c,u,y)}}if(t.offset>a.byteLength){let e=Math.ceil(t.offset/(Buffer.poolSize??8192))*(Buffer.poolSize??8192);return console.warn(`@colyseus/schema buffer overflow. Encoded state is higher than default BUFFER_SIZE. Use the following to increase default BUFFER_SIZE:

    import { Encoder } from "@colyseus/schema";
    Encoder.BUFFER_SIZE = ${Math.round(e/1024)} * 1024; // ${Math.round(e/1024)} KB
`),a=Buffer.alloc(e,a),a===this.sharedBuffer&&(this.sharedBuffer=a),this.encode({offset:l},r,a,o,c)}return a.subarray(0,t.offset)}encodeAll(e={offset:0},t=this.sharedBuffer){return this.encode(e,void 0,t,`allChanges`,!0)}encodeAllView(e,t,n,r=this.sharedBuffer){let i=n.offset;return this.encode(n,e,r,`allFilteredChanges`,!0,i),Buffer.concat([r.subarray(0,t),r.subarray(i,n.offset)])}encodeView(t,r,i,o=this.sharedBuffer){let s=i.offset;for(let[r,s]of t.changes){let c=this.root.changeTrees[r];if(c===void 0){t.changes.delete(r);continue}let l=Object.keys(s);if(l.length===0)continue;let u=c.ref.constructor,d=u[n],f=u[Symbol.metadata];o[i.offset++]=255,se.number(o,c.refId,i);for(let t=0,n=l.length;t<n;t++){let n=Number(l[t]),r=c.ref[a](n)!==void 0&&s[n]||e.OPERATION.DELETE;d(this,o,c,n,r,i,!1,!0,f)}}return t.changes.clear(),this.encode(i,t,o,`filteredChanges`,!1,s),Buffer.concat([o.subarray(0,r),o.subarray(s,i.offset)])}discardChanges(){let e=this.root.changes.next;for(;e;)e.changeTree.endEncode(`changes`),e=e.next;for(this.root.changes=I(),e=this.root.filteredChanges.next;e;)e.changeTree.endEncode(`filteredChanges`),e=e.next;this.root.filteredChanges=I()}tryEncodeTypeId(e,t,n,r){let i=this.context.getTypeId(t),a=this.context.getTypeId(n);a===void 0?console.warn(`@colyseus/schema WARNING: Class "${n.name}" is not registered on TypeRegistry - Please either tag the class with @entity or define a @type() field.`):i!==a&&(e[r.offset++]=213,se.number(e,a,r))}get hasChanges(){return this.root.changes.next!==void 0||this.root.filteredChanges.next!==void 0}}function St(e,t){if(t===-1||t>=e.length)return!1;let n=e.length-1;for(let r=t;r<n;r++)e[r]=e[r+1];return e.length=n,!0}class Ct extends Error{constructor(e){super(e),this.name=`DecodingWarning`}}class wt{constructor(){this.refs=new Map,this.refIds=new WeakMap,this.refCount={},this.deletedRefs=new Set,this.callbacks={},this.nextUniqueId=0}getNextUniqueId(){return this.nextUniqueId++}addRef(e,t,n=!0){this.refs.set(e,t),this.refIds.set(t,e),n&&(this.refCount[e]=(this.refCount[e]||0)+1),this.deletedRefs.has(e)&&this.deletedRefs.delete(e)}removeRef(e){let t=this.refCount[e];if(t===void 0)try{throw new Ct(`trying to remove refId that doesn't exist: `+e)}catch(e){console.warn(e)}else if(t===0)try{let t=this.refs.get(e);throw new Ct(`trying to remove refId '${e}' with 0 refCount (${t.constructor.name}: ${JSON.stringify(t)})`)}catch(e){console.warn(e)}else(this.refCount[e]=t-1)<=0&&this.deletedRefs.add(e)}clearRefs(){this.refs.clear(),this.deletedRefs.clear(),this.callbacks={},this.refCount={}}garbageCollectDeletedRefs(){this.deletedRefs.forEach(e=>{if(this.refCount[e]>0)return;let t=this.refs.get(e);if(t.constructor[Symbol.metadata]!==void 0){let e=t.constructor[Symbol.metadata];for(let n in e){let r=e[n].name,i=typeof t[r]==`object`&&this.refIds.get(t[r]);i&&!this.deletedRefs.has(i)&&this.removeRef(i)}}else typeof t[c]==`function`&&Array.from(t.values()).forEach(e=>{let t=this.refIds.get(e);this.deletedRefs.has(t)||this.removeRef(t)});this.refs.delete(e),delete this.refCount[e],delete this.callbacks[e]}),this.deletedRefs.clear()}addCallback(t,n,r){if(t===void 0){let t=typeof n==`number`?e.OPERATION[n]:n;throw Error(`Can't addCallback on '${t}' (refId is undefined)`)}return this.callbacks[t]||(this.callbacks[t]={}),this.callbacks[t][n]||(this.callbacks[t][n]=[]),this.callbacks[t][n].push(r),()=>this.removeCallback(t,n,r)}removeCallback(e,t,n){let r=this.callbacks?.[e]?.[t]?.indexOf(n);r!==void 0&&r!==-1&&St(this.callbacks[e][t],r)}}class Tt{constructor(e,t){this.currentRefId=0,this.setState(e),this.context=t||new Fe(e.constructor)}setState(e){this.state=e,this.root=new wt,this.root.addRef(0,e)}decode(e,t={offset:0},n=this.state){let i=[],a=this.root,o=e.byteLength,s=n.constructor[r];for(this.currentRefId=0;t.offset<o;)if(e[t.offset]==255){t.offset++,n[u]?.();let i=j.number(e,t),c=a.refs.get(i);c?(n=c,s=n.constructor[r],this.currentRefId=i):(console.error(`"refId" not found: ${i}`,{previousRef:n,previousRefId:this.currentRefId}),console.warn(`Please report this issue to the developers.`),this.skipCurrentStructure(e,t,o))}else s(this,e,t,n,i)===-1&&(console.warn(`@colyseus/schema: definition mismatch`),this.skipCurrentStructure(e,t,o));return n[u]?.(),this.triggerChanges?.(i),a.garbageCollectDeletedRefs(),i}skipCurrentStructure(e,t,n){let r={offset:t.offset};for(;t.offset<n&&!(e[t.offset]===255&&(r.offset=t.offset+1,this.root.refs.has(j.number(e,r))));)t.offset++}getInstanceType(e,t,n){let r;if(e[t.offset]===213){t.offset++;let n=j.number(e,t);r=this.context.get(n)}return r||n}createInstanceOfType(e){return new e}removeChildRefs(t,n){let r=typeof t[c]!=`string`,i=this.root.refIds.get(t);t.forEach((a,o)=>{n.push({ref:t,refId:i,op:e.OPERATION.DELETE,field:o,value:void 0,previousValue:a}),r&&this.root.removeRef(this.root.refIds.get(a))})}}class Et extends vt{}yt([ut(`string`)],Et.prototype,`name`,void 0),yt([ut(`string`)],Et.prototype,`type`,void 0),yt([ut(`number`)],Et.prototype,`referencedType`,void 0);class Dt extends vt{constructor(){super(...arguments),this.fields=new et}}yt([ut(`number`)],Dt.prototype,`id`,void 0),yt([ut(`number`)],Dt.prototype,`extendsId`,void 0),yt([ut([Et])],Dt.prototype,`fields`,void 0);class Ot extends vt{constructor(){super(...arguments),this.types=new et}static encode(e,t={offset:0}){let n=e.context,r=new Ot,i=new xt(r),a=n.schemas.get(e.state.constructor);a>0&&(r.rootType=a);let o=new Set,s={},c=e=>{if(e.extendsId===void 0||o.has(e.extendsId)){o.add(e.id),r.types.push(e);let t=s[e.id];t!==void 0&&(delete s[e.id],t.forEach(e=>c(e)))}else s[e.extendsId]===void 0&&(s[e.extendsId]=[]),s[e.extendsId].push(e)};n.schemas.forEach((e,t)=>{let r=new Dt;r.id=Number(e);let i=Object.getPrototypeOf(t);i!==vt&&(r.extendsId=n.schemas.get(i));let a=t[Symbol.metadata];if(a!==i[Symbol.metadata])for(let e in a){let t=Number(e),i=a[t].name;if(!Object.prototype.hasOwnProperty.call(a,i))continue;let o=new Et;o.name=i;let s,c=a[t];if(typeof c.type==`string`)s=c.type;else{let e;vt.is(c.type)?(s=`ref`,e=c.type):(s=Object.keys(c.type)[0],typeof c.type[s]==`string`?s+=`:`+c.type[s]:e=c.type[s]),o.referencedType=e?n.getTypeId(e):-1}o.type=s,r.fields.push(o)}c(r)});for(let e in s)s[e].forEach(e=>r.types.push(e));return i.encodeAll(t).slice(0,t.offset)}static decode(e,t){let n=new Ot;new Tt(n).decode(e,t);let r=new Fe;n.types.forEach(e=>{let t=r.get(e.extendsId)??vt,n=class extends t{};Fe.register(n),r.add(n,e.id)},{});let i=(e,t,n)=>{t.fields.forEach((t,i)=>{let a=n+i;if(t.referencedType!==void 0){let n=t.type,i=r.get(t.referencedType);if(!i){let e=t.type.split(`:`);n=e[0],i=e[1]}n===`ref`?P.addField(e,a,t.name,i):P.addField(e,a,t.name,{[n]:i})}else P.addField(e,a,t.name,t.type)})};n.types.forEach(e=>{let t=r.get(e.id),a=P.initialize(t),o=[],s=e;do o.push(s),s=n.types.find(e=>e.id===s.extendsId);while(s);let c=0;o.reverse().forEach(e=>{i(a,e,c),c+=e.fields.length})});let a=new(r.get(n.rootType||0));return new Tt(a,r)}}yt([ut([Dt])],Ot.prototype,`types`,void 0),yt([ut(`number`)],Ot.prototype,`rootType`,void 0);function kt(t){let n=t.root,r=n.callbacks,i=new WeakMap,a;t.triggerChanges=function(t){let i=new Set;for(let a=0,o=t.length;a<o;a++){let o=t[a],s=o.refId,c=o.ref,l=r[s];if(l){if((o.op&e.OPERATION.DELETE)===e.OPERATION.DELETE&&o.previousValue instanceof vt){let t=r[n.refIds.get(o.previousValue)]?.[e.OPERATION.DELETE];for(let e=t?.length-1;e>=0;e--)t[e]()}if(c instanceof vt){if(!i.has(s)){let t=l?.[e.OPERATION.REPLACE];for(let e=t?.length-1;e>=0;e--)t[e]()}if(l.hasOwnProperty(o.field)){let e=l[o.field];for(let t=e?.length-1;t>=0;t--)e[t](o.value,o.previousValue)}}else{if((o.op&e.OPERATION.DELETE)===e.OPERATION.DELETE){if(o.previousValue!==void 0){let t=l[e.OPERATION.DELETE];for(let e=t?.length-1;e>=0;e--)t[e](o.previousValue,o.dynamicIndex??o.field)}if((o.op&e.OPERATION.ADD)===e.OPERATION.ADD){let t=l[e.OPERATION.ADD];for(let e=t?.length-1;e>=0;e--)t[e](o.value,o.dynamicIndex??o.field)}}else if((o.op&e.OPERATION.ADD)===e.OPERATION.ADD&&o.previousValue!==o.value){let t=l[e.OPERATION.ADD];for(let e=t?.length-1;e>=0;e--)t[e](o.value,o.dynamicIndex??o.field)}if(o.value!==o.previousValue&&(o.value!==void 0||o.previousValue!==void 0)){let t=l[e.OPERATION.REPLACE];for(let e=t?.length-1;e>=0;e--)t[e](o.value,o.dynamicIndex??o.field)}}i.add(s)}}};function o(t,r){let c=r.instance?.constructor[Symbol.metadata]||t,l=r.instance&&typeof r.instance.forEach==`function`||t&&t[Symbol.metadata]===void 0;if(c&&!l){let t=function(e,t,o,s){return s&&r.instance[t]!==void 0&&!i.has(a)&&o(r.instance[t],void 0),n.addCallback(n.refIds.get(e),t,o)};return new Proxy({listen:function(e,n,o=!0){if(r.instance)return t(r.instance,e,n,o);{let s=()=>{};return r.onInstanceAvailable((r,c)=>{s=t(r,e,n,o&&c&&!i.has(a))}),()=>s()}},onChange:function(t){return n.addCallback(n.refIds.get(r.instance),e.OPERATION.REPLACE,t)},bindTo:function(t,i){return i||=Object.keys(c).map(e=>c[e].name),n.addCallback(n.refIds.get(r.instance),e.OPERATION.REPLACE,()=>{i.forEach(e=>t[e]=r.instance[e])})}},{get(e,t){let i=c[c[t]];if(i){let e=r.instance?.[t];return o(i.type,{instance:n.refIds.get(e)&&e,parentInstance:r.instance,onInstanceAvailable:(i=>{let a=s(r.instance).listen(t,(e,t)=>{i(e,!1),a?.()},!1);n.refIds.get(e)!==void 0&&i(e,!0)})})}return e[t]},has(e,t){return c[t]!==void 0},set(e,t,n){throw Error(`not allowed`)},deleteProperty(e,t){throw Error(`not allowed`)}})}{let t=function(t,r,o){return o&&t.forEach((e,t)=>r(e,t)),n.addCallback(n.refIds.get(t),e.OPERATION.ADD,(e,t)=>{i.set(r,!0),a=r,r(e,t),i.delete(r),a=void 0})},o=function(t,r){return n.addCallback(n.refIds.get(t),e.OPERATION.DELETE,r)},s=function(t,r){return n.addCallback(n.refIds.get(t),e.OPERATION.REPLACE,r)};return new Proxy({onAdd:function(e,n=!0){if(r.instance)return t(r.instance,e,n&&!i.has(a));if(r.onInstanceAvailable){let o=()=>{};return r.onInstanceAvailable((r,s)=>{o=t(r,e,n&&s&&!i.has(a))}),()=>o()}},onRemove:function(e){if(r.instance)return o(r.instance,e);if(r.onInstanceAvailable){let t=()=>{};return r.onInstanceAvailable(n=>{t=o(n,e)}),()=>t()}},onChange:function(e){if(r.instance)return s(r.instance,e);if(r.onInstanceAvailable){let t=()=>{};return r.onInstanceAvailable(n=>{t=s(n,e)}),()=>t()}}},{get(e,t){if(!e[t])throw Error(`Can't access '${t}' through callback proxy. access the instance directly.`);return e[t]},has(e,t){return e[t]!==void 0},set(e,t,n){throw Error(`not allowed`)},deleteProperty(e,t){throw Error(`not allowed`)}})}}function s(e){return o(void 0,{instance:e})}return s}function At(e,t){e.triggerChanges=t}class jt{constructor(e=!1){this.iterable=e,this.visible=new WeakSet,this.invisible=new WeakSet,this.changes=new Map,e&&(this.items=[])}add(t,n=-1,r=!0){let i=t?.[s],a=i.parent;if(!i)return console.warn(`StateView#add(), invalid object:`,t),!1;if(!a&&i.refId!==0)throw Error(`Cannot add a detached instance to the StateView. Make sure to assign the "${i.ref.constructor.name}" instance to the state before calling view.add()`);let o=t.constructor[Symbol.metadata];this.visible.add(i),this.iterable&&r&&this.items.push(t),r&&a&&this.addParentOf(i,n);let c=this.changes.get(i.refId);c===void 0&&(c={},this.changes.set(i.refId,c));let l=!1;if(i.forEachChild((e,t)=>{o&&o[t].tag!==void 0&&o[t].tag!==n||this.add(e.ref,n,!1)&&(l=!0)}),n!==-1){this.tags||=new WeakMap;let t;this.tags.has(i)?t=this.tags.get(i):(t=new Set,this.tags.set(i,t)),t.add(n),o?.[h]?.[n]?.forEach(t=>{i.getChange(t)!==e.OPERATION.DELETE&&(c[t]=e.OPERATION.ADD)})}else if(!i.isNew||l){let t=i.filteredChanges===void 0?i.allChanges:i.allFilteredChanges,r=this.invisible.has(i);for(let a=0,s=t.operations.length;a<s;a++){let s=t.operations[a];if(s===void 0)continue;let u=i.indexedOperations[s]??e.OPERATION.ADD,d=o?.[s].tag;u!==e.OPERATION.DELETE&&(r||d===void 0||d===n)&&(c[s]=u,l=!0)}}return l}addParentOf(t,n){let r=t.parent[s],i=t.parentIndex;if(!this.visible.has(r)){this.visible.add(r);let e=r.parent?.[s];e&&e.filteredChanges!==void 0&&this.addParentOf(r,n)}if(r.getChange(i)!==e.OPERATION.DELETE){let t=this.changes.get(r.refId);t===void 0&&(t={},this.changes.set(r.refId,t)),this.tags||=new WeakMap;let a;this.tags.has(r)?a=this.tags.get(r):(a=new Set,this.tags.set(r,a)),a.add(n),t[i]=e.OPERATION.ADD}}remove(t,n=-1,r=!1){let i=t[s];if(!i)return console.warn(`StateView#remove(), invalid object:`,t),this;this.visible.delete(i),this.iterable&&!r&&St(this.items,this.items.indexOf(t));let a=i.ref.constructor[Symbol.metadata],o=this.changes.get(i.refId);if(o===void 0&&(o={},this.changes.set(i.refId,o)),n===-1){let t=i.parent;if(t&&!P.isValidInstance(t)&&i.isFiltered){let n=t[s],r=this.changes.get(n.refId);r===void 0?(r={},this.changes.set(n.refId,r)):r[i.parentIndex]===e.OPERATION.ADD&&this.changes.delete(i.refId),r[i.parentIndex]=e.OPERATION.DELETE,this._recursiveDeleteVisibleChangeTree(i)}else a?.[m]?.forEach(t=>o[t]=e.OPERATION.DELETE)}else a?.[h][n].forEach(t=>o[t]=e.OPERATION.DELETE);if(this.tags&&this.tags.has(i)){let e=this.tags.get(i);n===void 0?this.tags.delete(i):(e.delete(n),e.size===0&&this.tags.delete(i))}return this}has(e){return this.visible.has(e[s])}hasTag(e,t=-1){return(this.tags?.get(e[s]))?.has(t)??!1}clear(){if(!this.iterable)throw Error(`StateView#clear() is only available for iterable StateView's. Use StateView(iterable: true) constructor.`);for(let e=0,t=this.items.length;e<t;e++)this.remove(this.items[e],-1,!0);this.items.length=0}isChangeTreeVisible(e){let t=this.visible.has(e);return!t&&e.isVisibilitySharedWithParent&&this.visible.has(e.parent[s])&&(this.visible.add(e),t=!0),t}_recursiveDeleteVisibleChangeTree(e){e.forEachChild(e=>{this.visible.delete(e),this._recursiveDeleteVisibleChangeTree(e)})}}M(`map`,{constructor:rt}),M(`array`,{constructor:et}),M(`set`,{constructor:L}),M(`collection`,{constructor:ot}),e.$changes=s,e.$childType=c,e.$decoder=r,e.$deleteByIndex=o,e.$encoder=n,e.$filter=i,e.$getByIndex=a,e.$track=t,e.ArraySchema=et,e.ChangeTree=ze,e.CollectionSchema=ot,e.Decoder=Tt,e.Encoder=xt,e.MapSchema=rt,e.Metadata=P,e.Reflection=Ot,e.ReflectionField=Et,e.ReflectionType=Dt,e.Schema=vt,e.SetSchema=L,e.StateView=jt,e.TypeContext=Fe,e.decode=j,e.decodeKeyValueOperation=Ke,e.decodeSchemaOperation=Ge,e.defineCustomTypes=Pe,e.defineTypes=pt,e.deprecated=ft,e.dumpChanges=z,e.encode=se,e.encodeArray=Ue,e.encodeKeyValueOperation=He,e.encodeSchemaOperation=Ve,e.entity=lt,e.getDecoderStateCallbacks=kt,e.getRawChangesCallback=At,e.registerType=M,e.schema=mt,e.type=ut,e.view=R}))})),Jf=r((t=>{var n=(Gf(),e(sf)),r=qf();t.H3TransportTransport=class{constructor(e){this.events=e,this.isOpen=!1,this.lengthPrefixBuffer=new Uint8Array(9)}connect(e,t={}){let n=t.fingerprint&&{serverCertificateHashes:[{algorithm:`sha-256`,value:new Uint8Array(t.fingerprint).buffer}]}||void 0;this.wt=new WebTransport(e,n),this.wt.ready.then(e=>{console.log(`WebTransport ready!`,e),this.isOpen=!0,this.unreliableReader=this.wt.datagrams.readable.getReader(),this.unreliableWriter=this.wt.datagrams.writable.getWriter(),this.wt.incomingBidirectionalStreams.getReader().read().then(e=>{this.reader=e.value.readable.getReader(),this.writer=e.value.writable.getWriter(),this.sendSeatReservation(t.room.roomId,t.sessionId,t.reconnectionToken),this.readIncomingData(),this.readIncomingUnreliableData()}).catch(e=>{console.error(`failed to read incoming stream`,e),console.error(`TODO: close the connection`)})}).catch(e=>{console.log(`WebTransport not ready!`,e),this._close()}),this.wt.closed.then(e=>{console.log(`WebTransport closed w/ success`,e),this.events.onclose({code:e.closeCode,reason:e.reason})}).catch(e=>{console.log(`WebTransport closed w/ error`,e),this.events.onerror(e),this.events.onclose({code:e.closeCode,reason:e.reason})}).finally(()=>{this._close()})}send(e){let t=r.encode.number(this.lengthPrefixBuffer,e.length,{offset:0}),n=new Uint8Array(t+e.length);n.set(this.lengthPrefixBuffer.subarray(0,t),0),n.set(e,t),this.writer.write(n)}sendUnreliable(e){let t=r.encode.number(this.lengthPrefixBuffer,e.length,{offset:0}),n=new Uint8Array(t+e.length);n.set(this.lengthPrefixBuffer.subarray(0,t),0),n.set(e,t),this.unreliableWriter.write(n)}close(e,t){try{this.wt.close({closeCode:e,reason:t})}catch(e){console.error(e)}}readIncomingData(){return n.__awaiter(this,void 0,void 0,function*(){let e;for(;this.isOpen;){try{e=yield this.reader.read();let t=e.value,n={offset:0};do{let e=r.decode.number(t,n);this.events.onmessage({data:t.subarray(n.offset,n.offset+e)}),n.offset+=e}while(n.offset<t.length)}catch(e){e.message.indexOf(`session is closed`)===-1&&console.error(`H3Transport: failed to read incoming data`,e);break}if(e.done)break}})}readIncomingUnreliableData(){return n.__awaiter(this,void 0,void 0,function*(){let e;for(;this.isOpen;){try{e=yield this.unreliableReader.read();let t=e.value,n={offset:0};do{let e=r.decode.number(t,n);this.events.onmessage({data:t.subarray(n.offset,n.offset+e)}),n.offset+=e}while(n.offset<t.length)}catch(e){e.message.indexOf(`session is closed`)===-1&&console.error(`H3Transport: failed to read incoming data`,e);break}if(e.done)break}})}sendSeatReservation(e,t,n){let i={offset:0},a=[];r.encode.string(a,e,i),r.encode.string(a,t,i),n&&r.encode.string(a,n,i),this.writer.write(new Uint8Array(a).buffer)}_close(){this.isOpen=!1}}})),Yf=r(((e,t)=>{t.exports=function(){throw Error(`ws does not work in the browser. Browser clients must use the native WebSocket object`)}})),Xf=r((e=>{var t=Yf(),n=globalThis.WebSocket||t;e.WebSocketTransport=class{constructor(e){this.events=e}send(e){this.ws.send(e)}sendUnreliable(e){console.warn(`colyseus.js: The WebSocket transport does not support unreliable messages`)}connect(e,t){try{this.ws=new n(e,{headers:t,protocols:this.protocols})}catch{this.ws=new n(e,this.protocols)}this.ws.binaryType=`arraybuffer`,this.ws.onopen=this.events.onopen,this.ws.onmessage=this.events.onmessage,this.ws.onclose=this.events.onclose,this.ws.onerror=this.events.onerror}close(e,t){this.ws.close(e,t)}get isOpen(){return this.ws.readyState===n.OPEN}}})),Zf=r((e=>{var t=Jf(),n=Xf();e.Connection=class{constructor(e){switch(this.events={},e){case`h3`:this.transport=new t.H3TransportTransport(this.events);break;default:this.transport=new n.WebSocketTransport(this.events)}}connect(e,t){this.transport.connect.call(this.transport,e,t)}send(e){this.transport.send(e)}sendUnreliable(e){this.transport.sendUnreliable(e)}close(e,t){this.transport.close(e,t)}get isOpen(){return this.transport.isOpen}}})),Qf=r((e=>{e.Protocol=void 0,(function(e){e[e.HANDSHAKE=9]=`HANDSHAKE`,e[e.JOIN_ROOM=10]=`JOIN_ROOM`,e[e.ERROR=11]=`ERROR`,e[e.LEAVE_ROOM=12]=`LEAVE_ROOM`,e[e.ROOM_DATA=13]=`ROOM_DATA`,e[e.ROOM_STATE=14]=`ROOM_STATE`,e[e.ROOM_STATE_PATCH=15]=`ROOM_STATE_PATCH`,e[e.ROOM_DATA_SCHEMA=16]=`ROOM_DATA_SCHEMA`,e[e.ROOM_DATA_BYTES=17]=`ROOM_DATA_BYTES`})(e.Protocol||={}),e.ErrorCode=void 0,(function(e){e[e.MATCHMAKE_NO_HANDLER=4210]=`MATCHMAKE_NO_HANDLER`,e[e.MATCHMAKE_INVALID_CRITERIA=4211]=`MATCHMAKE_INVALID_CRITERIA`,e[e.MATCHMAKE_INVALID_ROOM_ID=4212]=`MATCHMAKE_INVALID_ROOM_ID`,e[e.MATCHMAKE_UNHANDLED=4213]=`MATCHMAKE_UNHANDLED`,e[e.MATCHMAKE_EXPIRED=4214]=`MATCHMAKE_EXPIRED`,e[e.AUTH_FAILED=4215]=`AUTH_FAILED`,e[e.APPLICATION_ERROR=4216]=`APPLICATION_ERROR`})(e.ErrorCode||={})})),$f=r((e=>{var t={};function n(e,n){t[e]=n}function r(e){let n=t[e];if(!n)throw Error(`missing serializer: `+e);return n}e.getSerializer=r,e.registerSerializer=n})),ep=r((e=>{e.createNanoEvents=()=>({emit(e,...t){let n=this.events[e]||[];for(let e=0,r=n.length;e<r;e++)n[e](...t)},events:{},on(e,t){var n;return(n=this.events[e])!=null&&n.push(t)||(this.events[e]=[t]),()=>{this.events[e]=this.events[e]?.filter(e=>t!==e)}}})})),tp=r((e=>{var t=class{constructor(){this.handlers=[]}register(e,t=!1){return this.handlers.push(e),this}invoke(...e){this.handlers.forEach(t=>t.apply(this,e))}invokeAsync(...e){return Promise.all(this.handlers.map(t=>t.apply(this,e)))}remove(e){let t=this.handlers.indexOf(e);this.handlers[t]=this.handlers[this.handlers.length-1],this.handlers.pop()}clear(){this.handlers=[]}};function n(){let e=new t;function n(t){return e.register(t,this===null)}return n.once=t=>{let n=function(...r){t.apply(this,r),e.remove(n)};e.register(n)},n.remove=t=>e.remove(t),n.invoke=(...t)=>e.invoke(...t),n.invokeAsync=(...t)=>e.invokeAsync(...t),n.clear=()=>e.clear(),n}e.EventEmitter=t,e.createSignal=n})),np=r((e=>{var t=qf();function n(e){try{return t.getDecoderStateCallbacks(e.serializer.decoder)}catch{return}}e.SchemaSerializer=class{setState(e,t){this.decoder.decode(e,t)}getState(){return this.state}patch(e,t){return this.decoder.decode(e,t)}teardown(){this.decoder.root.clearRefs()}handshake(e,n){this.state?(t.Reflection.decode(e,n),this.decoder=new t.Decoder(this.state)):(this.decoder=t.Reflection.decode(e,n),this.state=this.decoder.state)}},e.getStateCallbacks=n}));function rp(e){try{if(!Dp.trusted&&!zp){let e=Op.sharedLength||0;e<Op.length&&(Op.length=e)}let t;if(Dp.randomAccessStructure&&W[G]<64&&W[G]>=32&&Vp?(t=Vp(W,G,Cp,Dp),W=null,!(e&&e.lazy)&&t&&(t=t.toJSON()),G=Cp):t=ap(),Mp&&=(G=Mp.postBundlePosition,null),zp&&(Op.restoreStructures=null),G==Cp)Op&&Op.restoreStructures&&ip(),Op=null,W=null,Np&&=null;else if(G>Cp)throw Error(`Unexpected end of MessagePack data`);else if(!zp){let e;try{e=JSON.stringify(t,(e,t)=>typeof t==`bigint`?`${t}n`:t).slice(0,100)}catch(t){e=`(JSON view not available `+t+`)`}throw Error(`Data read, but end of buffer not reached `+e)}return t}catch(e){throw Op&&Op.restoreStructures&&ip(),yp(),(e instanceof RangeError||e.message.startsWith(`Unexpected end of buffer`)||G>Cp)&&(e.incomplete=!0),e}}function ip(){for(let e in Op.restoreStructures)Op[e]=Op.restoreStructures[e];Op.restoreStructures=null}function ap(){let e=W[G++];if(e<160){if(e<128){if(e<64)return e;{let t=Op[e&63]||Dp.getStructures&&sp()[e&63];return t?(t.read||=op(t,e&63),t.read()):e}}if(e<144){if(e-=128,Dp.mapsAsObjects){let t={};for(let n=0;n<e;n++){let e=gp();e===`__proto__`&&(e=`__proto_`),t[e]=ap()}return t}{let t=new Map;for(let n=0;n<e;n++)t.set(ap(),ap());return t}}{e-=144;let t=Array(e);for(let n=0;n<e;n++)t[n]=ap();return Dp.freezeData?Object.freeze(t):t}}if(e<192){let t=e-160;if(jp>=G)return kp.slice(G-Ap,(G+=t)-Ap);if(jp==0&&Cp<140){let e=t<16?fp(t):dp(t);if(e!=null)return e}return Kp(t)}{let t;switch(e){case 192:return null;case 193:return Mp?(t=ap(),t>0?Mp[1].slice(Mp.position1,Mp.position1+=t):Mp[0].slice(Mp.position0,Mp.position0-=t)):Rp;case 194:return!1;case 195:return!0;case 196:if(t=W[G++],t===void 0)throw Error(`Unexpected end of buffer`);return mp(t);case 197:return t=Fp.getUint16(G),G+=2,mp(t);case 198:return t=Fp.getUint32(G),G+=4,mp(t);case 199:return hp(W[G++]);case 200:return t=Fp.getUint16(G),G+=2,hp(t);case 201:return t=Fp.getUint32(G),G+=4,hp(t);case 202:if(t=Fp.getFloat32(G),Dp.useFloat32>2){let e=im[(W[G]&127)<<1|W[G+1]>>7];return G+=4,(e*t+(t>0?.5:-.5)|0)/e}return G+=4,t;case 203:return t=Fp.getFloat64(G),G+=8,t;case 204:return W[G++];case 205:return t=Fp.getUint16(G),G+=2,t;case 206:return t=Fp.getUint32(G),G+=4,t;case 207:return Dp.int64AsType===`number`?(t=Fp.getUint32(G)*4294967296,t+=Fp.getUint32(G+4)):Dp.int64AsType===`string`?t=Fp.getBigUint64(G).toString():Dp.int64AsType===`auto`?(t=Fp.getBigUint64(G),t<=BigInt(2)<<BigInt(52)&&(t=Number(t))):t=Fp.getBigUint64(G),G+=8,t;case 208:return Fp.getInt8(G++);case 209:return t=Fp.getInt16(G),G+=2,t;case 210:return t=Fp.getInt32(G),G+=4,t;case 211:return Dp.int64AsType===`number`?(t=Fp.getInt32(G)*4294967296,t+=Fp.getUint32(G+4)):Dp.int64AsType===`string`?t=Fp.getBigInt64(G).toString():Dp.int64AsType===`auto`?(t=Fp.getBigInt64(G),t>=BigInt(-2)<<BigInt(52)&&t<=BigInt(2)<<BigInt(52)&&(t=Number(t))):t=Fp.getBigInt64(G),G+=8,t;case 212:if(t=W[G++],t==114)return $p(W[G++]&63);{let e=Pp[t];if(e)return e.read?(G++,e.read(ap())):e.noBuffer?(G++,e()):e(W.subarray(G,++G));throw Error(`Unknown extension `+t)}case 213:return t=W[G],t==114?(G++,$p(W[G++]&63,W[G++])):hp(2);case 214:return hp(4);case 215:return hp(8);case 216:return hp(16);case 217:return t=W[G++],jp>=G?kp.slice(G-Ap,(G+=t)-Ap):qp(t);case 218:return t=Fp.getUint16(G),G+=2,jp>=G?kp.slice(G-Ap,(G+=t)-Ap):Jp(t);case 219:return t=Fp.getUint32(G),G+=4,jp>=G?kp.slice(G-Ap,(G+=t)-Ap):Yp(t);case 220:return t=Fp.getUint16(G),G+=2,lp(t);case 221:return t=Fp.getUint32(G),G+=4,lp(t);case 222:return t=Fp.getUint16(G),G+=2,up(t);case 223:return t=Fp.getUint32(G),G+=4,up(t);default:if(e>=224)return e-256;if(e===void 0){let e=Error(`Unexpected end of MessagePack data`);throw e.incomplete=!0,e}throw Error(`Unknown MessagePack token `+e)}}}function op(e,t){function n(){if(n.count++>Bp){let n=e.read=Function(`r`,`return function(){return `+(Dp.freezeData?`Object.freeze`:``)+`({`+e.map(e=>e===`__proto__`?`__proto_:r()`:Wp.test(e)?e+`:r()`:`[`+JSON.stringify(e)+`]:r()`).join(`,`)+`})}`)(ap);return e.highByte===0&&(e.read=Gp(t,e.read)),n()}let r={};for(let t=0,n=e.length;t<n;t++){let n=e[t];n===`__proto__`&&(n=`__proto_`),r[n]=ap()}return Dp.freezeData?Object.freeze(r):r}return n.count=0,e.highByte===0?Gp(t,n):n}function sp(){let e=vp(()=>(W=null,Dp.getStructures()));return Op=Dp._mergeStructures(e,Op)}function cp(e){let t;if(e<16&&(t=fp(e)))return t;if(e>64&&Sp)return Sp.decode(W.subarray(G,G+=e));let n=G+e,r=[];for(t=``;G<n;){let e=W[G++];if(!(e&128))r.push(e);else if((e&224)==192){let t=W[G++]&63;r.push((e&31)<<6|t)}else if((e&240)==224){let t=W[G++]&63,n=W[G++]&63;r.push((e&31)<<12|t<<6|n)}else if((e&248)==240){let t=W[G++]&63,n=W[G++]&63,i=W[G++]&63,a=(e&7)<<18|t<<12|n<<6|i;a>65535&&(a-=65536,r.push(a>>>10&1023|55296),a=56320|a&1023),r.push(a)}else r.push(e);r.length>=4096&&(t+=Zp.apply(String,r),r.length=0)}return r.length>0&&(t+=Zp.apply(String,r)),t}function lp(e){let t=Array(e);for(let n=0;n<e;n++)t[n]=ap();return Dp.freezeData?Object.freeze(t):t}function up(e){if(Dp.mapsAsObjects){let t={};for(let n=0;n<e;n++){let e=gp();e===`__proto__`&&(e=`__proto_`),t[e]=ap()}return t}{let t=new Map;for(let n=0;n<e;n++)t.set(ap(),ap());return t}}function dp(e){let t=G,n=Array(e);for(let r=0;r<e;r++){let e=W[G++];if((e&128)>0){G=t;return}n[r]=e}return Zp.apply(String,n)}function fp(e){if(e<4){if(e<2){if(e===0)return``;{let e=W[G++];if((e&128)>1){--G;return}return Zp(e)}}{let t=W[G++],n=W[G++];if((t&128)>0||(n&128)>0){G-=2;return}if(e<3)return Zp(t,n);let r=W[G++];if((r&128)>0){G-=3;return}return Zp(t,n,r)}}{let t=W[G++],n=W[G++],r=W[G++],i=W[G++];if((t&128)>0||(n&128)>0||(r&128)>0||(i&128)>0){G-=4;return}if(e<6){if(e===4)return Zp(t,n,r,i);{let e=W[G++];if((e&128)>0){G-=5;return}return Zp(t,n,r,i,e)}}if(e<8){let a=W[G++],o=W[G++];if((a&128)>0||(o&128)>0){G-=6;return}if(e<7)return Zp(t,n,r,i,a,o);let s=W[G++];if((s&128)>0){G-=7;return}return Zp(t,n,r,i,a,o,s)}{let a=W[G++],o=W[G++],s=W[G++],c=W[G++];if((a&128)>0||(o&128)>0||(s&128)>0||(c&128)>0){G-=8;return}if(e<10){if(e===8)return Zp(t,n,r,i,a,o,s,c);{let e=W[G++];if((e&128)>0){G-=9;return}return Zp(t,n,r,i,a,o,s,c,e)}}if(e<12){let l=W[G++],u=W[G++];if((l&128)>0||(u&128)>0){G-=10;return}if(e<11)return Zp(t,n,r,i,a,o,s,c,l,u);let d=W[G++];if((d&128)>0){G-=11;return}return Zp(t,n,r,i,a,o,s,c,l,u,d)}{let l=W[G++],u=W[G++],d=W[G++],f=W[G++];if((l&128)>0||(u&128)>0||(d&128)>0||(f&128)>0){G-=12;return}if(e<14){if(e===12)return Zp(t,n,r,i,a,o,s,c,l,u,d,f);{let e=W[G++];if((e&128)>0){G-=13;return}return Zp(t,n,r,i,a,o,s,c,l,u,d,f,e)}}{let p=W[G++],m=W[G++];if((p&128)>0||(m&128)>0){G-=14;return}if(e<15)return Zp(t,n,r,i,a,o,s,c,l,u,d,f,p,m);let h=W[G++];if((h&128)>0){G-=15;return}return Zp(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}}}}}function pp(){let e=W[G++],t;if(e<192)t=e-160;else switch(e){case 217:t=W[G++];break;case 218:t=Fp.getUint16(G),G+=2;break;case 219:t=Fp.getUint32(G),G+=4;break;default:throw Error(`Expected string`)}return cp(t)}function mp(e){return Dp.copyBuffers?Uint8Array.prototype.slice.call(W,G,G+=e):W.subarray(G,G+=e)}function hp(e){let t=W[G++];if(Pp[t]){let n;return Pp[t](W.subarray(G,n=G+=e),e=>{G=e;try{return ap()}finally{G=n}})}throw Error(`Unknown extension type `+t)}function gp(){let e=W[G++];if(e>=160&&e<192){if(e-=160,jp>=G)return kp.slice(G-Ap,(G+=e)-Ap);if(!(jp==0&&Cp<180))return Kp(e)}else return G--,_p(ap());let t=(e<<5^(e>1?Fp.getUint16(G):e>0?W[G]:0))&4095,n=Qp[t],r=G,i=G+e-3,a,o=0;if(n&&n.bytes==e){for(;r<i;){if(a=Fp.getUint32(r),a!=n[o++]){r=1879048192;break}r+=4}for(i+=3;r<i;)if(a=W[r++],a!=n[o++]){r=1879048192;break}if(r===i)return G=r,n.string;i-=3,r=G}for(n=[],Qp[t]=n,n.bytes=e;r<i;)a=Fp.getUint32(r),n.push(a),r+=4;for(i+=3;r<i;)a=W[r++],n.push(a);let s=e<16?fp(e):dp(e);return s==null?n.string=Kp(e):n.string=s}function _p(e){if(typeof e==`string`)return e;if(typeof e==`number`||typeof e==`boolean`||typeof e==`bigint`)return e.toString();if(e==null)return e+``;if(Dp.allowArraysInMapKeys&&Array.isArray(e)&&e.flat().every(e=>[`string`,`number`,`boolean`,`bigint`].includes(typeof e)))return e.flat().toString();throw Error(`Invalid property type for record: ${typeof e}`)}function vp(e){Hp&&Hp();let t=Cp,n=G,r=Ep,i=Ap,a=jp,o=kp,s=Tp,c=Np,l=Mp,u=new Uint8Array(W.slice(0,Cp)),d=Op,f=Op.slice(0,Op.length),p=Dp,m=zp,h=e();return Cp=t,G=n,Ep=r,Ap=i,jp=a,kp=o,Tp=s,Np=c,Mp=l,W=u,zp=m,Op=d,Op.splice(0,Op.length,...f),Dp=p,Fp=new DataView(W.buffer,W.byteOffset,W.byteLength),h}function yp(){W=null,Np=null,Op=null}function bp(e){e.unpack?Pp[e.type]=e.unpack:Pp[e.type]=e}function xp(e){dm[0]=e;let t=im[(fm[3]&127)<<1|fm[2]>>7];return(t*e+(e>0?.5:-.5)|0)/t}var Sp,W,Cp,G,wp,Tp,Ep,Dp,Op,kp,Ap,jp,Mp,Np,Pp,Fp,Ip,Lp,Rp,zp,Bp,Vp,Hp,Up,Wp,Gp,Kp,qp,Jp,Yp,Xp,Zp,Qp,$p,em,tm,nm,rm,im,am,om,sm,cm,lm,um,dm,fm,pm=t((()=>{try{Sp=new TextDecoder}catch{}G=0,wp=[],Tp=wp,Ep=0,Dp={},Ap=0,jp=0,Pp=[],Ip={useRecords:!1,mapsAsObjects:!0},Lp=class{},Rp=new Lp,Rp.name=`MessagePack 0xC1`,zp=!1,Bp=2;try{Function(``)}catch{Bp=1/0}Up=class e{constructor(e){e&&(e.useRecords===!1&&e.mapsAsObjects===void 0&&(e.mapsAsObjects=!0),e.sequential&&e.trusted!==!1&&(e.trusted=!0,!e.structures&&e.useRecords!=0&&(e.structures=[],e.maxSharedStructures||=0)),e.structures?e.structures.sharedLength=e.structures.length:e.getStructures&&((e.structures=[]).uninitialized=!0,e.structures.sharedLength=0),e.int64AsNumber&&(e.int64AsType=`number`)),Object.assign(this,e)}unpack(t,n){if(W)return vp(()=>(yp(),this?this.unpack(t,n):e.prototype.unpack.call(Ip,t,n)));!t.buffer&&t.constructor===ArrayBuffer&&(t=typeof Buffer<`u`?Buffer.from(t):new Uint8Array(t)),typeof n==`object`?(Cp=n.end||t.length,G=n.start||0):(G=0,Cp=n>-1?n:t.length),Ep=0,jp=0,kp=null,Tp=wp,Mp=null,W=t;try{Fp=t.dataView||(t.dataView=new DataView(t.buffer,t.byteOffset,t.byteLength))}catch(e){throw W=null,t instanceof Uint8Array?e:Error(`Source must be a Uint8Array or Buffer but was a `+(t&&typeof t==`object`?t.constructor.name:typeof t))}if(this instanceof e){if(Dp=this,this.structures)return Op=this.structures,rp(n);(!Op||Op.length>0)&&(Op=[])}else Dp=Ip,(!Op||Op.length>0)&&(Op=[]);return rp(n)}unpackMultiple(e,t){let n,r=0;try{zp=!0;let i=e.length,a=this?this.unpack(e,i):om.unpack(e,i);if(t){if(t(a,r,G)===!1)return;for(;G<i;)if(r=G,t(rp(),r,G)===!1)return}else{for(n=[a];G<i;)r=G,n.push(rp());return n}}catch(e){throw e.lastPosition=r,e.values=n,e}finally{zp=!1,yp()}}_mergeStructures(e,t){e||=[],Object.isFrozen(e)&&(e=e.map(e=>e.slice(0)));for(let t=0,n=e.length;t<n;t++){let n=e[t];n&&(n.isShared=!0,t>=32&&(n.highByte=t-32>>5))}e.sharedLength=e.length;for(let n in t||[])if(n>=0){let r=e[n],i=t[n];i&&(r&&((e.restoreStructures||(e.restoreStructures=[]))[n]=r),e[n]=i)}return this.structures=e}decode(e,t){return this.unpack(e,t)}},Wp=/^[a-zA-Z_$][a-zA-Z\d_$]*$/,Gp=(e,t)=>function(){let n=W[G++];if(n===0)return t();let r=e<32?-(e+(n<<5)):e+(n<<5),i=Op[r]||sp()[r];if(!i)throw Error(`Record id is not defined for `+r);return i.read||=op(i,e),i.read()},Kp=cp,qp=cp,Jp=cp,Yp=cp,Xp=!1,Zp=String.fromCharCode,Qp=Array(4096),$p=(e,t)=>{let n=ap().map(_p),r=e;t!==void 0&&(e=e<32?-((t<<5)+e):(t<<5)+e,n.highByte=t);let i=Op[e];return i&&(i.isShared||zp)&&((Op.restoreStructures||(Op.restoreStructures=[]))[e]=i),Op[e]=n,n.read=op(n,r),n.read()},Pp[0]=()=>{},Pp[0].noBuffer=!0,Pp[66]=e=>{let t=e.length,n=BigInt(e[0]&128?e[0]-256:e[0]);for(let r=1;r<t;r++)n<<=BigInt(8),n+=BigInt(e[r]);return n},em={Error,TypeError,ReferenceError},Pp[101]=()=>{let e=ap();return(em[e[0]]||Error)(e[1],{cause:e[2]})},Pp[105]=e=>{if(Dp.structuredClone===!1)throw Error(`Structured clone extension is disabled`);let t=Fp.getUint32(G-4);Np||=new Map;let n=W[G],r;r=n>=144&&n<160||n==220||n==221?[]:{};let i={target:r};Np.set(t,i);let a=ap();return i.used?Object.assign(r,a):(i.target=a,a)},Pp[112]=e=>{if(Dp.structuredClone===!1)throw Error(`Structured clone extension is disabled`);let t=Fp.getUint32(G-4),n=Np.get(t);return n.used=!0,n.target},Pp[115]=()=>new Set(ap()),tm=[`Int8`,`Uint8`,`Uint8Clamped`,`Int16`,`Uint16`,`Int32`,`Uint32`,`Float32`,`Float64`,`BigInt64`,`BigUint64`].map(e=>e+`Array`),nm=typeof globalThis==`object`?globalThis:window,Pp[116]=e=>{let t=e[0],n=tm[t];if(!n){if(t===16){let t=new ArrayBuffer(e.length-1);return new Uint8Array(t).set(e.subarray(1)),t}throw Error(`Could not find typed array for code `+t)}return new nm[n](Uint8Array.prototype.slice.call(e,1).buffer)},Pp[120]=()=>{let e=ap();return new RegExp(e[0],e[1])},rm=[],Pp[98]=e=>{let t=(e[0]<<24)+(e[1]<<16)+(e[2]<<8)+e[3],n=G;return G+=t-e.length,Mp=rm,Mp=[pp(),pp()],Mp.position0=0,Mp.position1=0,Mp.postBundlePosition=G,G=n,ap()},Pp[255]=e=>e.length==4?new Date((e[0]*16777216+(e[1]<<16)+(e[2]<<8)+e[3])*1e3):e.length==8?new Date(((e[0]<<22)+(e[1]<<14)+(e[2]<<6)+(e[3]>>2))/1e6+((e[3]&3)*4294967296+e[4]*16777216+(e[5]<<16)+(e[6]<<8)+e[7])*1e3):e.length==12?new Date(((e[0]<<24)+(e[1]<<16)+(e[2]<<8)+e[3])/1e6+((e[4]&128?-281474976710656:0)+e[6]*1099511627776+e[7]*4294967296+e[8]*16777216+(e[9]<<16)+(e[10]<<8)+e[11])*1e3):new Date(`invalid`),im=Array(147);for(let e=0;e<256;e++)im[e]=+(`1e`+Math.floor(45.15-e*.30103));am=Up,om=new Up({useRecords:!1}),sm=om.unpack,cm=om.unpackMultiple,lm=om.unpack,um={NEVER:0,ALWAYS:1,DECIMAL_ROUND:3,DECIMAL_FIT:4},dm=new Float32Array(1),fm=new Uint8Array(dm.buffer,0,4)}));function mm(e,t,n,r){let i=e.byteLength;if(i+1<256){var{target:a,position:o}=n(4+i);a[o++]=199,a[o++]=i+1}else if(i+1<65536){var{target:a,position:o}=n(5+i);a[o++]=200,a[o++]=i+1>>8,a[o++]=i+1&255}else{var{target:a,position:o,targetView:s}=n(7+i);a[o++]=201,s.setUint32(o,i+1),o+=4}a[o++]=116,a[o++]=t,e.buffer||(e=new Uint8Array(e)),a.set(new Uint8Array(e.buffer,e.byteOffset,e.byteLength),o)}function hm(e,t){let n=e.byteLength;var r,i;if(n<256){var{target:r,position:i}=t(n+2);r[i++]=196,r[i++]=n}else if(n<65536){var{target:r,position:i}=t(n+3);r[i++]=197,r[i++]=n>>8,r[i++]=n&255}else{var{target:r,position:i,targetView:a}=t(n+5);r[i++]=198,a.setUint32(i,n),i+=4}r.set(e,i)}function gm(e,t,n,r){let i=e.length;switch(i){case 1:t[n++]=212;break;case 2:t[n++]=213;break;case 4:t[n++]=214;break;case 8:t[n++]=215;break;case 16:t[n++]=216;break;default:i<256?(t[n++]=199,t[n++]=i):i<65536?(t[n++]=200,t[n++]=i>>8,t[n++]=i&255):(t[n++]=201,t[n++]=i>>24,t[n++]=i>>16&255,t[n++]=i>>8&255,t[n++]=i&255)}return t[n++]=r,t.set(e,n),n+=i,n}function _m(e,t){let n,r=t.length*6,i=e.length-r;for(;n=t.pop();){let t=n.offset,a=n.id;e.copyWithin(t+r,t,i),r-=6;let o=t+r;e[o++]=214,e[o++]=105,e[o++]=a>>24,e[o++]=a>>16&255,e[o++]=a>>8&255,e[o++]=a&255,i=t}return e}function vm(e,t,n){if(jm.length>0){km.setUint32(jm.position+e,q+n-jm.position-e),jm.stringsPosition=q-e;let r=jm;jm=null,t(r[0]),t(r[1])}}function ym(e){if(e.Class){if(!e.pack&&!e.write)throw Error(`Extension has no pack or write function`);if(e.pack&&!e.type)throw Error(`Extension has no type (numeric code to identify the extension)`);Cm.unshift(e.Class),Sm.unshift(e)}bp(e)}function bm(e,t){return e.isCompatible=e=>{let n=!e||(t.lastNamedStructuresLength||0)===e.length;return n||t._mergeStructures(e),n},e}var xm,Sm,Cm,wm,Tm,Em,Dm,K,Om,km,q,Am,jm,Mm,Nm,Pm,Fm,Im,Lm,Rm,zm,Bm,Vm,Hm,Um,Wm,Gm,Km,qm=t((()=>{pm();try{xm=new TextEncoder}catch{}wm=typeof Buffer<`u`,Tm=wm?function(e){return Buffer.allocUnsafeSlow(e)}:Uint8Array,Em=wm?Buffer:Uint8Array,Dm=wm?4294967296:2144337920,q=0,jm=null,Nm=21760,Pm=/[\u0080-\uFFFF]/,Fm=Symbol(`record-id`),Im=class extends Up{constructor(e){super(e),this.offset=0;let t,n,r,i,a=Em.prototype.utf8Write?function(e,t){return K.utf8Write(e,t,K.byteLength-t)}:xm&&xm.encodeInto?function(e,t){return xm.encodeInto(e,K.subarray(t)).written}:!1,o=this;e||={};let s=e&&e.sequential,c=e.structures||e.saveStructures,l=e.maxSharedStructures;if(l??=c?32:0,l>8160)throw Error(`Maximum maxSharedStructure is 8160`);e.structuredClone&&e.moreTypes==null&&(this.moreTypes=!0);let u=e.maxOwnStructures;u??=c?32:64,!this.structures&&e.useRecords!=0&&(this.structures=[]);let d=l>32||u+l>64,f=l+64,p=l+u+64;if(p>8256)throw Error(`Maximum maxSharedStructure + maxOwnStructure is 8192`);let m=[],h=0,g=0;this.pack=this.encode=function(e,a){if(K||(K=new Tm(8192),km=K.dataView||(K.dataView=new DataView(K.buffer,0,8192)),q=0),Am=K.length-10,Am-q<2048?(K=new Tm(K.length),km=K.dataView||(K.dataView=new DataView(K.buffer,0,K.length)),Am=K.length-10,q=0):q=q+7&2147483640,t=q,a&2048&&(q+=a&255),i=o.structuredClone?new Map:null,o.bundleStrings&&typeof e!=`string`?(jm=[],jm.size=1/0):jm=null,r=o.structures,r){r.uninitialized&&(r=o._mergeStructures(o.getStructures()));let e=r.sharedLength||0;if(e>l)throw Error(`Shared structures is larger than maximum shared structures, try increasing maxSharedStructures to `+r.sharedLength);if(!r.transitions){r.transitions=Object.create(null);for(let t=0;t<e;t++){let e=r[t];if(!e)continue;let n,i=r.transitions;for(let t=0,r=e.length;t<r;t++){let r=e[t];n=i[r],n||=i[r]=Object.create(null),i=n}i[Fm]=t+64}this.lastNamedStructuresLength=e}s||(r.nextId=e+64)}n&&=!1;let c;try{o.randomAccessStructure&&e&&e.constructor&&e.constructor===Object?D(e):y(e);let n=jm;if(jm&&vm(t,y,0),i&&i.idsToInsert){let e=i.idsToInsert.sort((e,t)=>e.offset>t.offset?1:-1),r=e.length,a=-1;for(;n&&r>0;){let i=e[--r].offset+t;i<n.stringsPosition+t&&a===-1&&(a=0),i>n.position+t?a>=0&&(a+=6):(a>=0&&(km.setUint32(n.position+t,km.getUint32(n.position+t)+a),a=-1),n=n.previous,r++)}a>=0&&n&&km.setUint32(n.position+t,km.getUint32(n.position+t)+a),q+=e.length*6,q>Am&&w(q),o.offset=q;let s=_m(K.subarray(t,q),e);return i=null,s}return o.offset=q,a&512?(K.start=t,K.end=q,K):K.subarray(t,q)}catch(e){throw c=e,e}finally{if(r&&(_(),n&&o.saveStructures)){let n=r.sharedLength||0,i=K.subarray(t,q),s=bm(r,o);if(!c)return o.saveStructures(s,s.isCompatible)===!1?o.pack(e,a):(o.lastNamedStructuresLength=n,K.length>1073741824&&(K=null),i)}K.length>1073741824&&(K=null),a&1024&&(q=t)}};let _=()=>{g<10&&g++;let e=r.sharedLength||0;if(r.length>e&&!s&&(r.length=e),h>1e4)r.transitions=null,g=0,h=0,m.length>0&&(m=[]);else if(m.length>0&&!s){for(let e=0,t=m.length;e<t;e++)m[e][Fm]=0;m=[]}},v=e=>{var t=e.length;t<16?K[q++]=144|t:t<65536?(K[q++]=220,K[q++]=t>>8,K[q++]=t&255):(K[q++]=221,km.setUint32(q,t),q+=4);for(let n=0;n<t;n++)y(e[n])},y=e=>{q>Am&&(K=w(q));var n=typeof e,r;if(n===`string`){let n=e.length;if(jm&&n>=4&&n<4096){if((jm.size+=n)>Nm){let e,n=(jm[0]?jm[0].length*3+jm[1].length:0)+10;q+n>Am&&(K=w(q+n));let r;jm.position?(r=jm,K[q]=200,q+=3,K[q++]=98,e=q-t,q+=4,vm(t,y,0),km.setUint16(e+t-3,q-t-e)):(K[q++]=214,K[q++]=98,e=q-t,q+=4),jm=[``,``],jm.previous=r,jm.size=0,jm.position=e}let r=Pm.test(e);jm[+!r]+=e,K[q++]=193,y(r?-n:n);return}let i;i=n<32?1:n<256?2:n<65536?3:5;let o=n*3;if(q+o>Am&&(K=w(q+o)),n<64||!a){let t,a,o,s=q+i;for(t=0;t<n;t++)a=e.charCodeAt(t),a<128?K[s++]=a:a<2048?(K[s++]=a>>6|192,K[s++]=a&63|128):(a&64512)==55296&&((o=e.charCodeAt(t+1))&64512)==56320?(a=65536+((a&1023)<<10)+(o&1023),t++,K[s++]=a>>18|240,K[s++]=a>>12&63|128,K[s++]=a>>6&63|128,K[s++]=a&63|128):(K[s++]=a>>12|224,K[s++]=a>>6&63|128,K[s++]=a&63|128);r=s-q-i}else r=a(e,q+i);r<32?K[q++]=160|r:r<256?(i<2&&K.copyWithin(q+2,q+1,q+1+r),K[q++]=217,K[q++]=r):r<65536?(i<3&&K.copyWithin(q+3,q+2,q+2+r),K[q++]=218,K[q++]=r>>8,K[q++]=r&255):(i<5&&K.copyWithin(q+5,q+3,q+3+r),K[q++]=219,km.setUint32(q,r),q+=4),q+=r}else if(n===`number`){if(e>>>0===e)e<32||e<128&&this.useRecords===!1||e<64&&!this.randomAccessStructure?K[q++]=e:e<256?(K[q++]=204,K[q++]=e):e<65536?(K[q++]=205,K[q++]=e>>8,K[q++]=e&255):(K[q++]=206,km.setUint32(q,e),q+=4);else if((e|0)===e)e>=-32?K[q++]=256+e:e>=-128?(K[q++]=208,K[q++]=e+256):e>=-32768?(K[q++]=209,km.setInt16(q,e),q+=2):(K[q++]=210,km.setInt32(q,e),q+=4);else{let t;if((t=this.useFloat32)>0&&e<4294967296&&e>=-2147483648){K[q++]=202,km.setFloat32(q,e);let n;if(t<4||((n=e*im[(K[q]&127)<<1|K[q+1]>>7])|0)===n){q+=4;return}q--}K[q++]=203,km.setFloat64(q,e),q+=8}}else if(n===`object`||n===`function`){if(!e)K[q++]=192;else{if(i){let n=i.get(e);if(n){n.id||=(i.idsToInsert||(i.idsToInsert=[])).push(n),K[q++]=214,K[q++]=112,km.setUint32(q,n.id),q+=4;return}i.set(e,{offset:q-t})}let a=e.constructor;if(a===Object)C(e);else if(a===Array)v(e);else if(a===Map){if(this.mapAsEmptyObject)K[q++]=128;else{r=e.size,r<16?K[q++]=128|r:r<65536?(K[q++]=222,K[q++]=r>>8,K[q++]=r&255):(K[q++]=223,km.setUint32(q,r),q+=4);for(let[t,n]of e)y(t),y(n)}}else{for(let t=0,n=Sm.length;t<n;t++){let n=Cm[t];if(e instanceof n){let n=Sm[t];if(n.write){n.type&&(K[q++]=212,K[q++]=n.type,K[q++]=0);let t=n.write.call(this,e);t===e?Array.isArray(e)?v(e):C(e):y(t);return}let r=K,i=km,a=q;K=null;let o;try{o=n.pack.call(this,e,e=>(K=r,r=null,q+=e,q>Am&&w(q),{target:K,targetView:km,position:q-e}),y)}finally{r&&(K=r,km=i,q=a,Am=K.length-10)}o&&(o.length+q>Am&&w(o.length+q),q=gm(o,K,q,n.type));return}}if(Array.isArray(e))v(e);else{if(e.toJSON){let t=e.toJSON();if(t!==e)return y(t)}if(n===`function`)return y(this.writeFunction&&this.writeFunction(e));C(e)}}}}else if(n===`boolean`)K[q++]=e?195:194;else if(n===`bigint`){if(e<BigInt(1)<<BigInt(63)&&e>=-(BigInt(1)<<BigInt(63)))K[q++]=211,km.setBigInt64(q,e);else if(e<BigInt(1)<<BigInt(64)&&e>0)K[q++]=207,km.setBigUint64(q,e);else if(this.largeBigIntToFloat)K[q++]=203,km.setFloat64(q,Number(e));else if(this.largeBigIntToString)return y(e.toString());else if(this.useBigIntExtension&&e<BigInt(2)**BigInt(1023)&&e>-(BigInt(2)**BigInt(1023))){K[q++]=199,q++,K[q++]=66;let t=[],n;do{let r=e&BigInt(255);n=(r&BigInt(128))===BigInt(e<BigInt(0)?128:0),t.push(r),e>>=BigInt(8)}while(e!==BigInt(0)&&e!==BigInt(-1)||!n);K[q-2]=t.length;for(let e=t.length;e>0;)K[q++]=Number(t[--e]);return}else throw RangeError(e+` was too large to fit in MessagePack 64-bit integer format, use useBigIntExtension, or set largeBigIntToFloat to convert to float-64, or set largeBigIntToString to convert to string`);q+=8}else if(n===`undefined`)this.encodeUndefinedAsNil?K[q++]=192:(K[q++]=212,K[q++]=0,K[q++]=0);else throw Error(`Unknown type: `+n)},b=this.variableMapSize||this.coercibleKeyAsNumber||this.skipValues?e=>{let t;if(this.skipValues){t=[];for(let n in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(n))&&!this.skipValues.includes(e[n])&&t.push(n)}else t=Object.keys(e);let n=t.length;n<16?K[q++]=128|n:n<65536?(K[q++]=222,K[q++]=n>>8,K[q++]=n&255):(K[q++]=223,km.setUint32(q,n),q+=4);let r;if(this.coercibleKeyAsNumber)for(let i=0;i<n;i++){r=t[i];let n=Number(r);y(isNaN(n)?r:n),y(e[r])}else for(let i=0;i<n;i++)y(r=t[i]),y(e[r])}:e=>{K[q++]=222;let n=q-t;q+=2;let r=0;for(let t in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(t))&&(y(t),y(e[t]),r++);if(r>65535)throw Error(`Object is too large to serialize with fast 16-bit map size, use the "variableMapSize" option to serialize this object`);K[n+++t]=r>>8,K[n+t]=r&255},x=this.useRecords===!1?b:e.progressiveRecords&&!d?e=>{let n,i=r.transitions||(r.transitions=Object.create(null)),a=q++-t,o;for(let s in e)if(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(s)){if(n=i[s],n)i=n;else{let c=Object.keys(e),l=i;i=r.transitions;let u=0;for(let e=0,t=c.length;e<t;e++){let t=c[e];n=i[t],n||(n=i[t]=Object.create(null),u++),i=n}a+t+1==q?(q--,T(i,c,u)):E(i,c,a,u),o=!0,i=l[s]}y(e[s])}if(!o){let n=i[Fm];n?K[a+t]=n:E(i,Object.keys(e),a,0)}}:e=>{let t,n=r.transitions||(r.transitions=Object.create(null)),i=0;for(let r in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(r))&&(t=n[r],t||(t=n[r]=Object.create(null),i++),n=t);let a=n[Fm];a?a>=96&&d?(K[q++]=((a-=96)&31)+96,K[q++]=a>>5):K[q++]=a:T(n,n.__keys__||Object.keys(e),i);for(let t in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(t))&&y(e[t])},S=typeof this.useRecords==`function`&&this.useRecords,C=S?e=>{S(e)?x(e):b(e)}:x,w=e=>{let n;if(e>16777216){if(e-t>Dm)throw Error(`Packed buffer would be larger than maximum buffer size`);n=Math.min(Dm,Math.round(Math.max((e-t)*(e>67108864?1.25:2),4194304)/4096)*4096)}else n=(Math.max(e-t<<2,K.length-1)>>12)+1<<12;let r=new Tm(n);return km=r.dataView||=new DataView(r.buffer,0,n),e=Math.min(e,K.length),K.copy?K.copy(r,0,t,e):r.set(K.slice(t,e)),q-=t,t=0,Am=r.length-10,K=r},T=(e,t,i)=>{let a=r.nextId;a||=64,a<f&&this.shouldShareStructure&&!this.shouldShareStructure(t)?(a=r.nextOwnId,a<p||(a=f),r.nextOwnId=a+1):(a>=p&&(a=f),r.nextId=a+1);let o=t.highByte=a>=96&&d?a-96>>5:-1;e[Fm]=a,e.__keys__=t,r[a-64]=t,a<f?(t.isShared=!0,r.sharedLength=a-63,n=!0,o>=0?(K[q++]=(a&31)+96,K[q++]=o):K[q++]=a):(o>=0?(K[q++]=213,K[q++]=114,K[q++]=(a&31)+96,K[q++]=o):(K[q++]=212,K[q++]=114,K[q++]=a),i&&(h+=g*i),m.length>=u&&(m.shift()[Fm]=0),m.push(e),y(t))},E=(e,n,r,i)=>{let a=K,o=q,s=Am,c=t;K=Om,q=0,t=0,K||(Om=K=new Tm(8192)),Am=K.length-10,T(e,n,i),Om=K;let l=q;if(K=a,q=o,Am=s,t=c,l>1){let e=q+l-1;e>Am&&w(e);let n=r+t;K.copyWithin(n+l,n+1,q),K.set(Om.slice(0,l),n),q=e}else K[r+t]=Om[0]},D=e=>{let i=Mm(e,K,t,q,r,w,(e,t,r)=>{if(r)return n=!0;q=t;let i=K;return y(e),_(),i===K?q:{position:q,targetView:km,target:K}},this);if(i===0)return C(e);q=i}}useBuffer(e){K=e,K.dataView||(K.dataView=new DataView(K.buffer,K.byteOffset,K.byteLength)),km=K.dataView,q=0}set position(e){q=e}get position(){return q}set buffer(e){K=e}get buffer(){return K}clearSharedData(){this.structures&&=[],this.typedStructs&&=[]}},Cm=[Date,Set,Error,RegExp,ArrayBuffer,Object.getPrototypeOf(Uint8Array.prototype).constructor,Lp],Sm=[{pack(e,t,n){let r=e.getTime()/1e3;if((this.useTimestamp32||e.getMilliseconds()===0)&&r>=0&&r<4294967296){let{target:e,targetView:n,position:i}=t(6);e[i++]=214,e[i++]=255,n.setUint32(i,r)}else if(r>0&&r<4294967296){let{target:n,targetView:i,position:a}=t(10);n[a++]=215,n[a++]=255,i.setUint32(a,e.getMilliseconds()*4e6+(r/1e3/4294967296|0)),i.setUint32(a+4,r)}else if(isNaN(r)){if(this.onInvalidDate)return t(0),n(this.onInvalidDate());let{target:e,targetView:r,position:i}=t(3);e[i++]=212,e[i++]=255,e[i++]=255}else{let{target:n,targetView:i,position:a}=t(15);n[a++]=199,n[a++]=12,n[a++]=255,i.setUint32(a,e.getMilliseconds()*1e6),i.setBigInt64(a+4,BigInt(Math.floor(r)))}}},{pack(e,t,n){if(this.setAsEmptyObject)return t(0),n({});let r=Array.from(e),{target:i,position:a}=t(this.moreTypes?3:0);this.moreTypes&&(i[a++]=212,i[a++]=115,i[a++]=0),n(r)}},{pack(e,t,n){let{target:r,position:i}=t(this.moreTypes?3:0);this.moreTypes&&(r[i++]=212,r[i++]=101,r[i++]=0),n([e.name,e.message,e.cause])}},{pack(e,t,n){let{target:r,position:i}=t(this.moreTypes?3:0);this.moreTypes&&(r[i++]=212,r[i++]=120,r[i++]=0),n([e.source,e.flags])}},{pack(e,t){this.moreTypes?mm(e,16,t):hm(wm?Buffer.from(e):new Uint8Array(e),t)}},{pack(e,t){let n=e.constructor;n!==Em&&this.moreTypes?mm(e,tm.indexOf(n.name),t):hm(e,t)}},{pack(e,t){let{target:n,position:r}=t(1);n[r]=193}}],Lm=new Im({useRecords:!1}),Rm=Lm.pack,zm=Lm.pack,Bm=Im,{NEVER:Vm,ALWAYS:Hm,DECIMAL_ROUND:Um,DECIMAL_FIT:Wm}=um,Gm=1024,Km=2048}));function Jm(e,t={}){if(!e||typeof e!=`object`)throw Error(`first argument must be an Iterable, Async Iterable, or a Promise for an Async Iterable`);if(typeof e[Symbol.iterator]==`function`)return Ym(e,t);if(typeof e.then==`function`||typeof e[Symbol.asyncIterator]==`function`)return Xm(e,t);throw Error(`first argument must be an Iterable, Async Iterable, Iterator, Async Iterator, or a Promise`)}function*Ym(e,t){let n=new Im(t);for(let t of e)yield n.pack(t)}async function*Xm(e,t){let n=new Im(t);for await(let t of e)yield n.pack(t)}function Zm(e,t={}){if(!e||typeof e!=`object`)throw Error(`first argument must be an Iterable, Async Iterable, Iterator, Async Iterator, or a promise`);let n=new Up(t),r,i=e=>{let t;r&&=(e=Buffer.concat([r,e]),void 0);try{t=n.unpackMultiple(e)}catch(n){if(n.incomplete)r=e.slice(n.lastPosition),t=n.values;else throw n}return t};if(typeof e[Symbol.iterator]==`function`)return(function*(){for(let t of e)yield*i(t)})();if(typeof e[Symbol.asyncIterator]==`function`)return(async function*(){for await(let t of e)yield*i(t)})()}var Qm,$m,eh=t((()=>{qm(),pm(),Qm=Zm,$m=Jm})),th=n({ALWAYS:()=>Hm,C1:()=>Rp,DECIMAL_FIT:()=>Wm,DECIMAL_ROUND:()=>Um,Decoder:()=>am,Encoder:()=>Bm,FLOAT32_OPTIONS:()=>um,NEVER:()=>Vm,Packr:()=>Im,RESERVE_START_SPACE:()=>Km,RESET_BUFFER_MODE:()=>Gm,REUSE_BUFFER_MODE:()=>512,Unpackr:()=>Up,addExtension:()=>ym,clearSource:()=>yp,decode:()=>lm,decodeIter:()=>Qm,encode:()=>zm,encodeIter:()=>$m,isNativeAccelerationEnabled:()=>Xp,mapsAsObjects:()=>!0,pack:()=>Rm,roundFloat32:()=>xp,unpack:()=>sm,unpackMultiple:()=>cm,useRecords:()=>!1}),nh=t((()=>{qm(),pm(),eh()})),rh=r((t=>{var n=Zf(),r=Qf(),i=$f(),a=ep(),o=tp(),s=qf(),c=np(),l=Kf(),u=(nh(),e(th));t.Room=class e{constructor(e,t){this.onStateChange=o.createSignal(),this.onError=o.createSignal(),this.onLeave=o.createSignal(),this.onJoin=o.createSignal(),this.hasJoined=!1,this.onMessageHandlers=a.createNanoEvents(),this.roomId=null,this.name=e,this.packr=new u.Packr,this.packr.encode(void 0),t&&(this.serializer=new(i.getSerializer(`schema`)),this.rootSchema=t,this.serializer.state=new t),this.onError((e,t)=>console.warn?.call(console,`colyseus.js - onError => (${e}) ${t}`)),this.onLeave(()=>this.removeAllListeners())}connect(t,r,i=this,a,o){let s=new n.Connection(a.protocol);if(i.connection=s,s.events.onmessage=e.prototype.onMessageCallback.bind(i),s.events.onclose=function(e){var t;i.hasJoined?e.code===l.CloseCode.DEVMODE_RESTART&&r?r():(i.onLeave.invoke(e.code,e.reason),i.destroy()):((t=console.warn)==null||t.call(console,`Room connection was closed unexpectedly (${e.code}): ${e.reason}`),i.onError.invoke(e.code,e.reason))},s.events.onerror=function(e){var t;(t=console.warn)==null||t.call(console,`Room, onError (${e.code}): ${e.reason}`),i.onError.invoke(e.code,e.reason)},a.protocol===`h3`){let e=new URL(t);s.connect(e.origin,a)}else s.connect(t,o)}leave(e=!0){return new Promise(t=>{this.onLeave(e=>t(e)),this.connection?e?(this.packr.buffer[0]=r.Protocol.LEAVE_ROOM,this.connection.send(this.packr.buffer.subarray(0,1))):this.connection.close():this.onLeave.invoke(l.CloseCode.CONSENTED)})}onMessage(e,t){return this.onMessageHandlers.on(this.getMessageHandlerKey(e),t)}send(e,t){let n={offset:1};this.packr.buffer[0]=r.Protocol.ROOM_DATA,typeof e==`string`?s.encode.string(this.packr.buffer,e,n):s.encode.number(this.packr.buffer,e,n),this.packr.position=0;let i=t===void 0?this.packr.buffer.subarray(0,n.offset):this.packr.pack(t,2048+n.offset);this.connection.send(i)}sendUnreliable(e,t){let n={offset:1};this.packr.buffer[0]=r.Protocol.ROOM_DATA,typeof e==`string`?s.encode.string(this.packr.buffer,e,n):s.encode.number(this.packr.buffer,e,n),this.packr.position=0;let i=t===void 0?this.packr.buffer.subarray(0,n.offset):this.packr.pack(t,2048+n.offset);this.connection.sendUnreliable(i)}sendBytes(e,t){let n={offset:1};if(this.packr.buffer[0]=r.Protocol.ROOM_DATA_BYTES,typeof e==`string`?s.encode.string(this.packr.buffer,e,n):s.encode.number(this.packr.buffer,e,n),t.byteLength+n.offset>this.packr.buffer.byteLength){let e=new Uint8Array(n.offset+t.byteLength);e.set(this.packr.buffer),this.packr.useBuffer(e)}this.packr.buffer.set(t,n.offset),this.connection.send(this.packr.buffer.subarray(0,n.offset+t.byteLength))}get state(){return this.serializer.getState()}removeAllListeners(){this.onJoin.clear(),this.onStateChange.clear(),this.onError.clear(),this.onLeave.clear(),this.onMessageHandlers.events={},this.serializer instanceof c.SchemaSerializer&&(this.serializer.decoder.root.callbacks={})}onMessageCallback(e){let t=new Uint8Array(e.data),n={offset:1},a=t[0];if(a===r.Protocol.JOIN_ROOM){let e=s.decode.utf8Read(t,n,t[n.offset++]);if(this.serializerId=s.decode.utf8Read(t,n,t[n.offset++]),!this.serializer){let e=i.getSerializer(this.serializerId);this.serializer=new e}t.byteLength>n.offset&&this.serializer.handshake&&this.serializer.handshake(t,n),this.reconnectionToken=`${this.roomId}:${e}`,this.hasJoined=!0,this.onJoin.invoke(),this.packr.buffer[0]=r.Protocol.JOIN_ROOM,this.connection.send(this.packr.buffer.subarray(0,1))}else if(a===r.Protocol.ERROR){let e=s.decode.number(t,n),r=s.decode.string(t,n);this.onError.invoke(e,r)}else if(a===r.Protocol.LEAVE_ROOM)this.leave();else if(a===r.Protocol.ROOM_STATE)this.serializer.setState(t,n),this.onStateChange.invoke(this.serializer.getState());else if(a===r.Protocol.ROOM_STATE_PATCH)this.serializer.patch(t,n),this.onStateChange.invoke(this.serializer.getState());else if(a===r.Protocol.ROOM_DATA){let e=s.decode.stringCheck(t,n)?s.decode.string(t,n):s.decode.number(t,n),r=t.byteLength>n.offset?u.unpack(t,{start:n.offset}):void 0;this.dispatchMessage(e,r)}else if(a===r.Protocol.ROOM_DATA_BYTES){let e=s.decode.stringCheck(t,n)?s.decode.string(t,n):s.decode.number(t,n);this.dispatchMessage(e,t.subarray(n.offset))}}dispatchMessage(e,t){var n;let r=this.getMessageHandlerKey(e);this.onMessageHandlers.events[r]?this.onMessageHandlers.emit(r,t):this.onMessageHandlers.events[`*`]?this.onMessageHandlers.emit(`*`,e,t):(n=console.warn)==null||n.call(console,`colyseus.js: onMessage() not registered for type '${e}'.`)}destroy(){this.serializer&&this.serializer.teardown()}getMessageHandlerKey(e){switch(typeof e){case`string`:return e;case`number`:return`i${e}`;default:throw Error(`invalid message type.`)}}}})),ih=n({del:()=>uh,get:()=>sh,patch:()=>lh,post:()=>ch,put:()=>dh,send:()=>oh});function ah(e,t){t.headers=e.headers||{},t.statusMessage=e.statusText,t.statusCode=e.status,t.data=e.response}function oh(e,t,n){return new Promise(function(r,i){n||={};var a=new XMLHttpRequest,o,s,c,l=n.body,u=n.headers||{};for(o in n.timeout&&(a.timeout=n.timeout),a.ontimeout=a.onerror=function(e){e.timeout=e.type==`timeout`,i(e)},a.onabort=function(e){e.aborted=!0,i(e)},a.open(e,t.href||t),a.onload=function(){for(c=a.getAllResponseHeaders().trim().split(/[\r\n]+/),ah(a,a);s=c.shift();)s=s.split(`: `),a.headers[s.shift().toLowerCase()]=s.join(`: `);if(s=a.headers[`content-type`],s&&~s.indexOf(`application/json`))try{a.data=JSON.parse(a.data,n.reviver)}catch(e){return ah(a,e),i(e)}(a.status>=400?i:r)(a)},typeof FormData<`u`&&l instanceof FormData||l&&typeof l==`object`&&(u[`content-type`]=`application/json`,l=JSON.stringify(l)),a.withCredentials=!!n.withCredentials,u)a.setRequestHeader(o,u[o]);a.send(l),n.signal&&n.signal.addEventListener(`abort`,function(){a.abort()})})}var sh,ch,lh,uh,dh,fh=t((()=>{sh=oh.bind(oh,`GET`),ch=oh.bind(oh,`POST`),lh=oh.bind(oh,`PATCH`),uh=oh.bind(oh,`DELETE`),dh=oh.bind(oh,`PUT`)})),ph=r((t=>{var n=Kf(),r=(fh(),e(ih));function i(e){var t=Object.create(null);return e&&Object.keys(e).forEach(function(n){if(n!=="default"){var r=Object.getOwnPropertyDescriptor(e,n);Object.defineProperty(t,n,r.get?r:{enumerable:!0,get:function(){return e[n]}})}}),t.default=e,Object.freeze(t)}var a=i(r);t.HTTP=class{constructor(e,t={}){this.client=e,this.headers=t}get(e,t={}){return this.request(`get`,e,t)}post(e,t={}){return this.request(`post`,e,t)}del(e,t={}){return this.request(`del`,e,t)}put(e,t={}){return this.request(`put`,e,t)}request(e,t,r={}){return a[e](this.client.getHttpEndpoint(t),this.getOptions(r)).catch(e=>{if(e.aborted)throw new n.AbortError(`Request aborted`);let t=e.statusCode,r=e.data?.error||e.statusMessage||e.message;throw!t&&!r?e:new n.ServerError(t,r)})}getOptions(e){return e.headers=Object.assign({},this.headers,e.headers),this.authToken&&(e.headers.Authorization=`Bearer ${this.authToken}`),typeof cc<`u`&&cc.sys&&cc.sys.isNative||(e.withCredentials=!0),e}}})),mh=r((t=>{var n=(Gf(),e(sf)),r;function i(){if(!r)try{r=typeof cc<`u`&&cc.sys&&cc.sys.localStorage?cc.sys.localStorage:window.localStorage}catch{}return!r&&globalThis.indexedDB!==void 0&&(r=new c),r||={cache:{},setItem:function(e,t){this.cache[e]=t},getItem:function(e){this.cache[e]},removeItem:function(e){delete this.cache[e]}},r}function a(e,t){i().setItem(e,t)}function o(e){i().removeItem(e)}function s(e,t){let n=i().getItem(e);typeof Promise>`u`||!(n instanceof Promise)?t(n):n.then(e=>t(e))}var c=class{constructor(){this.dbPromise=new Promise(e=>{let t=indexedDB.open(`_colyseus_storage`,1);t.onupgradeneeded=()=>t.result.createObjectStore(`store`),t.onsuccess=()=>e(t.result)})}tx(e,t){return n.__awaiter(this,void 0,void 0,function*(){return t((yield this.dbPromise).transaction(`store`,e).objectStore(`store`))})}setItem(e,t){return this.tx(`readwrite`,n=>n.put(t,e)).then()}getItem(e){return n.__awaiter(this,void 0,void 0,function*(){let t=yield this.tx(`readonly`,t=>t.get(e));return new Promise(e=>{t.onsuccess=()=>e(t.result)})})}removeItem(e){return this.tx(`readwrite`,t=>t.delete(e)).then()}};t.getItem=s,t.removeItem=o,t.setItem=a})),hh=r((t=>{var n=(Gf(),e(sf)),r=mh(),i=ep(),a,o,s,c,l=class{constructor(e){this.http=e,this.settings={path:`/auth`,key:`colyseus-auth-token`},a.set(this,!1),o.set(this,void 0),s.set(this,void 0),c.set(this,i.createNanoEvents()),r.getItem(this.settings.key,e=>this.token=e)}set token(e){this.http.authToken=e}get token(){return this.http.authToken}onChange(e){let t=n.__classPrivateFieldGet(this,c,`f`).on(`change`,e);return n.__classPrivateFieldGet(this,a,`f`)||n.__classPrivateFieldSet(this,o,new Promise((e,t)=>{this.getUserData().then(e=>{this.emitChange(Object.assign(Object.assign({},e),{token:this.token}))}).catch(e=>{this.emitChange({user:null,token:void 0})}).finally(()=>{e()})}),`f`),n.__classPrivateFieldSet(this,a,!0,`f`),t}getUserData(){return n.__awaiter(this,void 0,void 0,function*(){if(this.token)return(yield this.http.get(`${this.settings.path}/userdata`)).data;throw Error(`missing auth.token`)})}registerWithEmailAndPassword(e,t,r){return n.__awaiter(this,void 0,void 0,function*(){let n=(yield this.http.post(`${this.settings.path}/register`,{body:{email:e,password:t,options:r}})).data;return this.emitChange(n),n})}signInWithEmailAndPassword(e,t){return n.__awaiter(this,void 0,void 0,function*(){let n=(yield this.http.post(`${this.settings.path}/login`,{body:{email:e,password:t}})).data;return this.emitChange(n),n})}signInAnonymously(e){return n.__awaiter(this,void 0,void 0,function*(){let t=(yield this.http.post(`${this.settings.path}/anonymous`,{body:{options:e}})).data;return this.emitChange(t),t})}sendPasswordResetEmail(e){return n.__awaiter(this,void 0,void 0,function*(){return(yield this.http.post(`${this.settings.path}/forgot-password`,{body:{email:e}})).data})}signInWithProvider(e){return n.__awaiter(this,arguments,void 0,function*(e,t={}){return new Promise((r,i)=>{let a=t.width||480,o=t.height||768,c=this.token?`?token=${this.token}`:``,l=`Login with ${e[0].toUpperCase()+e.substring(1)}`,u=this.http.client.getHttpEndpoint(`${t.prefix||`${this.settings.path}/provider`}/${e}${c}`),d=screen.width/2-a/2,f=screen.height/2-o/2;n.__classPrivateFieldSet(this,s,window.open(u,l,`toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=`+a+`, height=`+o+`, top=`+f+`, left=`+d),`f`);let p=e=>{(e.data.user!==void 0||e.data.token!==void 0)&&(clearInterval(m),n.__classPrivateFieldGet(this,s,`f`).close(),n.__classPrivateFieldSet(this,s,void 0,`f`),window.removeEventListener(`message`,p),e.data.error===void 0?(r(e.data),this.emitChange(e.data)):i(e.data.error))},m=setInterval(()=>{(!n.__classPrivateFieldGet(this,s,`f`)||n.__classPrivateFieldGet(this,s,`f`).closed)&&(n.__classPrivateFieldSet(this,s,void 0,`f`),i(`cancelled`),window.removeEventListener(`message`,p))},200);window.addEventListener(`message`,p)})})}signOut(){return n.__awaiter(this,void 0,void 0,function*(){this.emitChange({user:null,token:null})})}emitChange(e){e.token!==void 0&&(this.token=e.token,e.token===null?r.removeItem(this.settings.key):r.setItem(this.settings.key,e.token)),n.__classPrivateFieldGet(this,c,`f`).emit(`change`,e)}};a=new WeakMap,o=new WeakMap,s=new WeakMap,c=new WeakMap,t.Auth=l})),gh=r((e=>{function t(e){let t=(window==null?void 0:window.location)?.hostname||`localhost`,n=e.hostname.split(`.`),r=!e.hostname.includes(`trycloudflare.com`)&&!e.hostname.includes(`discordsays.com`)&&n.length>2?`/${n[0]}`:``;return e.pathname.startsWith(`/.proxy`)?`${e.protocol}//${t}${r}${e.pathname}${e.search}`:`${e.protocol}//${t}/.proxy/colyseus${r}${e.pathname}${e.search}`}e.discordURLBuilder=t})),_h=r((t=>{var n=(Gf(),e(sf)),r=Kf(),i=rh(),a=ph(),o=hh(),s=gh(),c=class e extends Error{constructor(t,n){super(t),this.code=n,this.name=`MatchMakeError`,Object.setPrototypeOf(this,e.prototype)}},l=typeof window<`u`&&(window==null?void 0:window.location)?.hostname!==void 0?`${window.location.protocol.replace(`http`,`ws`)}//${window.location.hostname}${window.location.port&&`:${window.location.port}`}`:`ws://127.0.0.1:2567`,u=class{constructor(e=l,t){if(typeof e==`string`){let t=e.startsWith(`/`)?new URL(e,l):new URL(e),n=t.protocol===`https:`||t.protocol===`wss:`,r=Number(t.port||(n?443:80));this.settings={hostname:t.hostname,pathname:t.pathname,port:r,secure:n,searchParams:t.searchParams.toString()||void 0}}else e.port===void 0&&(e.port=e.secure?443:80),e.pathname===void 0&&(e.pathname=``),this.settings=e;this.settings.pathname.endsWith(`/`)&&(this.settings.pathname=this.settings.pathname.slice(0,-1)),this.http=new a.HTTP(this,t?.headers||{}),this.auth=new o.Auth(this.http),this.urlBuilder=t?.urlBuilder,!this.urlBuilder&&typeof window<`u`&&((window==null?void 0:window.location)?.hostname)?.includes(`discordsays.com`)&&(this.urlBuilder=s.discordURLBuilder,console.log(`Colyseus SDK: Discord Embedded SDK detected. Using custom URL builder.`))}joinOrCreate(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`joinOrCreate`,e,t,n)})}create(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`create`,e,t,n)})}join(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`join`,e,t,n)})}joinById(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`joinById`,e,t,n)})}reconnect(e,t){return n.__awaiter(this,void 0,void 0,function*(){if(typeof e==`string`&&typeof t==`string`)throw Error("DEPRECATED: .reconnect() now only accepts 'reconnectionToken' as argument.\nYou can get this token from previously connected `room.reconnectionToken`");let[n,r]=e.split(`:`);if(!n||!r)throw Error(`Invalid reconnection token format.
The format should be roomId:reconnectionToken`);return yield this.createMatchMakeRequest(`reconnect`,n,{reconnectionToken:r},t)})}consumeSeatReservation(e,t,i){return n.__awaiter(this,void 0,void 0,function*(){let a=this.createRoom(e.room.name,t);a.roomId=e.room.roomId,a.sessionId=e.sessionId;let o={sessionId:a.sessionId};e.reconnectionToken&&(o.reconnectionToken=e.reconnectionToken);let s=i||a;return a.connect(this.buildEndpoint(e.room,o,e.protocol),e.devMode&&(()=>n.__awaiter(this,void 0,void 0,function*(){console.info(`[Colyseus devMode]: ${String.fromCodePoint(128260)} Re-establishing connection with room id '${a.roomId}'...`);let r=0,i=()=>n.__awaiter(this,void 0,void 0,function*(){r++;try{yield this.consumeSeatReservation(e,t,s),console.info(`[Colyseus devMode]: ${String.fromCodePoint(9989)} Successfully re-established connection with room '${a.roomId}'`)}catch{r<8?(console.info(`[Colyseus devMode]: ${String.fromCodePoint(128260)} retrying... (${r} out of 8)`),setTimeout(i,2e3)):console.info(`[Colyseus devMode]: ${String.fromCodePoint(10060)} Failed to reconnect. Is your server running? Please check server logs.`)}});setTimeout(i,2e3)})),s,e,this.http.headers),new Promise((e,t)=>{let n=(e,n)=>t(new r.ServerError(e,n));s.onError.once(n),s.onJoin.once(()=>{s.onError.remove(n),e(s)})})})}createMatchMakeRequest(e,t){return n.__awaiter(this,arguments,void 0,function*(e,t,n={},r,i){let a=(yield this.http.post(`matchmake/${e}/${t}`,{headers:{Accept:`application/json`,"Content-Type":`application/json`},body:JSON.stringify(n)})).data;if(a.error)throw new c(a.error,a.code);return e===`reconnect`&&(a.reconnectionToken=n.reconnectionToken),yield this.consumeSeatReservation(a,r,i)})}createRoom(e,t){return new i.Room(e,t)}buildEndpoint(e,t={},n=`ws`){let r=this.settings.searchParams||``;this.http.authToken&&(t._authToken=this.http.authToken);for(let e in t)t.hasOwnProperty(e)&&(r+=(r?`&`:``)+`${e}=${t[e]}`);n===`h3`&&(n=`http`);let i=this.settings.secure?`${n}s://`:`${n}://`;e.publicAddress?i+=`${e.publicAddress}`:i+=`${this.settings.hostname}${this.getEndpointPort()}${this.settings.pathname}`;let a=`${i}/${e.processId}/${e.roomId}?${r}`;return this.urlBuilder?this.urlBuilder(new URL(a)):a}getHttpEndpoint(e=``){let t=e.startsWith(`/`)?e:`/${e}`,n=`${this.settings.secure?`https`:`http`}://${this.settings.hostname}${this.getEndpointPort()}${this.settings.pathname}${t}`;return this.settings.searchParams&&(n+=`?${this.settings.searchParams}`),this.urlBuilder?this.urlBuilder(new URL(n)):n}getEndpointPort(){return this.settings.port!==80&&this.settings.port!==443?`:${this.settings.port}`:``}};u.VERSION=`0.16.22`,t.Client=u,t.MatchMakeError=c})),vh=r((e=>{e.NoneSerializer=class{setState(e){}getState(){return null}patch(e){}teardown(){}handshake(e){}}})),yh=r((e=>{of();var t=_h(),n=Qf(),r=rh(),i=hh(),a=Kf(),o=np(),s=vh(),c=$f();c.registerSerializer(`schema`,o.SchemaSerializer),c.registerSerializer(`none`,s.NoneSerializer),e.Client=t.Client,e.MatchMakeError=t.MatchMakeError,Object.defineProperty(e,"ErrorCode",{enumerable:!0,get:function(){return n.ErrorCode}}),Object.defineProperty(e,"Protocol",{enumerable:!0,get:function(){return n.Protocol}}),e.Room=r.Room,e.Auth=i.Auth,e.ServerError=a.ServerError,e.SchemaSerializer=o.SchemaSerializer,e.getStateCallbacks=o.getStateCallbacks,e.registerSerializer=c.registerSerializer}))(),bh=`https://solquicks-points.solquicks-45c.workers.dev`,xh=`http://localhost:8787`,Sh=/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(xh)?bh:xh,Ch=class{constructor(){this._client=null,this.room=null,this.onScoreUpdate=null,this.onKillFeed=null,this.onMatchOver=null,this.onMatchReset=null,this.onPlayerJoined=null,this.onPlayerLeft=null,this.onStateChange=null,this.onRoleChanged=null,this.onAfkKick=null,this.onTimeUpdate=null,this.onMmrUpdate=null,this.onChatMessage=null,this.onPing=null,this.onDamaged=null,this.onShot=null,this.onPosCorrect=null,this.onMatchStart=null,this.onPack=null,this.onBlast=null,this.onDropped=null,this.onRankedResult=null,this._lastMoveAt=0,this._afkInterval=null}async joinMatch(e=`rifleman`,t=`Ranger`,{ranked:n=!1,ticket:r}={}){return this._enter(()=>this._client.joinOrCreate(n?`ranked`:`tdm`,n?{role:e,name:t,ticket:r}:{role:e,name:t,ticket:r,party:``}))}async joinPrivate({roomId:e,seat:t},n,r){return this._enter(()=>this._client.joinById(e,{seat:t,role:n,phone:r}))}async _enter(e){this.lastError=null;try{return this.room=await e(),await new Promise(e=>{if(this.getLocalPlayer())return e();let t=setTimeout(e,3e3);this.room.onStateChange(()=>{this.getLocalPlayer()&&(clearTimeout(t),e())})}),this._bindListeners(),this._startAfkPing(),console.log(`[Net] Joined ${this.room.name} room`),this.room}catch(e){return this.lastError=e?.message??String(e),console.warn(`[Net] Could not connect to server — playing offline:`,e.message),null}}_bindListeners(){let e=this.room;(0,yh.getStateCallbacks)(e)(e.state).onChange(()=>{this.onStateChange?.(e.state),this.onScoreUpdate?.({teamAScore:e.state.teamAScore,teamBScore:e.state.teamBScore}),this.onTimeUpdate?.(e.state.timeLeft??0)}),e.onMessage(`kill_feed`,e=>this.onKillFeed?.(e)),e.onMessage(`match_over`,e=>this.onMatchOver?.(e)),e.onMessage(`match_reset`,()=>this.onMatchReset?.()),e.onMessage(`player_joined`,e=>this.onPlayerJoined?.(e)),e.onMessage(`player_left`,e=>this.onPlayerLeft?.(e)),e.onMessage(`role_changed`,e=>this.onRoleChanged?.(e)),e.onMessage(`role_unavailable`,()=>{}),e.onMessage(`mmr_update`,e=>this.onMmrUpdate?.(e)),e.onMessage(`chat_message`,e=>this.onChatMessage?.(e)),e.onMessage(`ping`,e=>this.onPing?.(e)),e.onMessage(`damaged`,e=>this.onDamaged?.(e)),e.onMessage(`shot`,e=>this.onShot?.(e)),e.onMessage(`pos_correct`,e=>this.onPosCorrect?.(e)),e.onMessage(`ranked_result`,e=>this.onRankedResult?.(e)),e.onMessage(`afk_kick`,()=>{this.onAfkKick?.(),this.disconnect()}),e.onMessage(`go`,()=>this.onMatchStart?.()),e.onMessage(`pack`,e=>this.onPack?.(e)),e.onMessage(`blast`,e=>this.onBlast?.(e)),this.isPrivate&&e.onLeave(()=>{this.room===e&&(this.disconnect(),this.onDropped?.())})}get isPrivate(){return this.room?.name===`match`}get isDriver(){return this.isPrivate&&this.room.state.driver===this.room.sessionId}getOthers(){return this.getPlayers().filter(e=>e.id!==this.room.sessionId)}sendBots(e){this.room?.send(`bots`,{list:e})}sendBotShot(e,t,n){this.room?.send(`bot_shot`,{id:e,ox:t.x,oy:t.y,oz:t.z,dx:n.x,dy:n.y,dz:n.z})}sendBotHit(e,t,n){this.room?.send(`bot_hit`,{id:e,targetId:t,damage:n})}sendBotHeal(e){this.room?.send(`bot_heal`,{id:e})}sendBotSpawn(e,t,n){this.room?.send(`bot_spawn`,{id:e,x:t,z:n})}sendCover(e,t){this.room?.send(`cover`,{i:e,damage:t})}sendPack(e){this.room?.send(`pack`,{i:e})}sendBlast({x:e,y:t,z:n},r,i){this.room?.send(`blast`,{x:e,y:t,z:n,r,color:i})}_startAfkPing(){clearInterval(this._afkInterval),this._afkInterval=setInterval(()=>{this.room?.send(`afk_ping`,{})},25e3)}sendKill(){this.isPrivate||this.room?.send(`kill`,{})}sendHit(e,t){e&&typeof t==`number`&&this.room?.send(`hit`,{targetId:e,damage:Math.floor(t)})}sendHeal(e,t){this.room?.send(`heal`,{targetId:e,amount:Math.floor(t??30)})}sendUltCharge(e){this.room?.send(`ult_charge`,{pct:Math.max(0,Math.min(100,Math.floor(e)))})}sendMove(e,t,n,r,i,a){if(!this.room)return;let o=performance.now();if(o-this._lastMoveAt<50)return;this._lastMoveAt=o;let s=e=>Math.round(e*100)/100;this.room.send(`move`,{x:s(e),y:s(t),z:s(n),yaw:s(r),crouch:!!i,hp:a})}sendShot(e,t,n=``){this.room?.send(`shot`,{ox:e.x,oy:e.y,oz:e.z,dx:t.x,dy:t.y,dz:t.z,w:n})}sendDied(){this.room?.send(`died`,{})}sendSpawned(){this.room?.send(`spawned`,{}),this._lastMoveAt=0}getRemoteHumans(){return this.room?.state?.players?[...this.room.state.players.values()].filter(e=>!e.isBot&&e.id!==this.room.sessionId):[]}requestRole(e){this.room?.send(`request_role`,{role:e})}sendChat(e){typeof e==`string`&&e.trim()&&this.room?.send(`chat`,{text:e.slice(0,120)})}sendVoiceJoin(){this.room?.send(`voice_join`,{})}sendVoiceLeave(){this.room?.send(`voice_leave`,{})}sendVoiceSignal(e,t){this.room?.send(`voice_signal`,{to:e,data:t})}sendPing(e,t,n){[`enemy`,`help`,`go`,`defend`].includes(e)&&this.room?.send(`ping`,{type:e,x:t,z:n})}get teamAScore(){return this.room?.state?.teamAScore??0}get teamBScore(){return this.room?.state?.teamBScore??0}get timeLeft(){return this.room?this.room.state?.timeLeft??0:null}get phase(){return this.room?.state?.phase??`playing`}get matchId(){return this.room?.state?.matchId??null}getPlayers(){return this.room?.state?.players?[...this.room.state.players.values()]:[]}getLocalPlayer(){return this.room?.state?.players?.get(this.room.sessionId)??null}get localTeam(){return this.getLocalPlayer()?.team??null}disconnect(){clearInterval(this._afkInterval),this._afkInterval=null;let e=this.room;this.room=null,e?.leave()}},wh={rifleman:{displayName:`Titan`,lore:`A decorated Moon Corps soldier who never backs down from a firefight.`,personality:`Confident`,hp:100,speedMult:1,weapon:`ranger_rifle`,abilityName:`Frag Grenade`,abilityCooldown:10,ultName:`Orbital Strike`,ultKillsNeeded:5},sniper:{displayName:`Luna`,lore:`A ghost operative who grew up on the dark side of the moon and sees everything.`,personality:`Calm`,hp:100,speedMult:.92,weapon:`moon_sniper`,abilityName:`Recon Pulse`,abilityCooldown:15,ultName:`Wallhack`,ultKillsNeeded:6},cqb:{displayName:`Apollo`,lore:`The fastest ranger alive — always first through the door and last to leave.`,personality:`Aggressive`,hp:100,speedMult:1.08,weapon:`moon_shotgun`,abilityName:`Adrenaline Shot`,abilityCooldown:12,ultName:`Overdrive`,ultKillsNeeded:5},tank:{displayName:`Eclipse`,lore:`A walking fortress who has shielded her squad through every battle on the moon.`,personality:`Stoic`,hp:300,speedMult:.75,weapon:`meteor_minigun`,abilityName:`Bubble Dome`,abilityCooldown:12,ultName:`Ground Slam`,ultKillsNeeded:8},healer:{displayName:`Meteor`,lore:`A field medic who believes every ranger deserves to make it home.`,personality:`Warm`,hp:100,speedMult:1,weapon:`star_gun`,abilityName:`Med Grenade`,abilityCooldown:14,ultName:`Mass Heal`,ultKillsNeeded:7},assault:{displayName:`Assault`,hp:100,speedMult:1,weapon:`moon_rifle`,abilityName:`Plasma Grenade`,abilityCooldown:12,ultName:`Fire Storm`,ultKillsNeeded:6},demolisher:{displayName:`Demolisher`,hp:275,speedMult:.8,weapon:`crater_maker`,abilityName:`Shockwave`,abilityCooldown:14,ultName:`Crater Bomb`,ultKillsNeeded:7},scout:{displayName:`Scout`,hp:80,speedMult:1.15,weapon:`moon_pistol`,abilityName:`Dash`,abilityCooldown:10,ultName:`Ghost Mode`,ultKillsNeeded:5},blade:{displayName:`Blade`,hp:100,speedMult:1.1,weapon:`space_knife`,abilityName:`Phase Shift`,abilityCooldown:11,ultName:`Shadow Strike`,ultKillsNeeded:4}},Th=[{role:`rifleman`,name:`Assault`,color:4033535,desc:`Fast and flexible. Leads the push.`,guns:[`ranger_rifle`,`moon_rifle`,`moon_sniper`,`eclipse_rifle`]},{role:`healer`,name:`Healer`,color:3135882,desc:`Keeps the squad on its feet.`,guns:[`star_gun`,`moon_pistol`,`lifeline_carbine`,`nebula_beam`]},{role:`tank`,name:`Tank`,color:16748334,desc:`Slow, tough, hard to move.`,guns:[`meteor_minigun`,`moon_shotgun`,`crater_maker`,`void_cannon`]}];function Eh(e){return(Th.find(t=>t.role===e)??Th[0]).name}var Dh=[`tank`,`healer`,`rifleman`,`rifleman`,`rifleman`];function Oh(e){let t=[...Dh];return t.splice(Math.max(0,t.indexOf(e)),1),t}var kh=()=>[...Dh],Ah=[`ranger_rifle_fire`,`moon_rifle_fire`,`star_gun_fire`,`moon_shotgun_fire`,`crater_maker_fire`,`meteor_minigun_fire`,`moon_sniper_fire`,`moon_pistol_fire`,`impact_body`,`impact_head`],jh={};async function Mh(e){let t=lt(`weapons`,e);if(!(!t||e in jh)){jh[e]=null;try{jh[e]=await zh().decodeAudioData(await(await fetch(t)).arrayBuffer())}catch{}}}var Nh={};function Ph(e,t=1){let n=lt(`weapons`,e);if(!n)return!1;if(jh[e]){let n=zh(),r=n.createBufferSource(),i=n.createGain();return r.buffer=jh[e],i.gain.value=t,r.connect(i),i.connect(Rh(n)),r.start(),!0}Mh(e);let r=Nh[e];return(!r||!r.paused)&&(r=new Audio(n),Nh[e]||(Nh[e]=r)),r.volume=Math.min(1,t*Ih),r.currentTime=0,r.play().catch(()=>{}),!0}var Fh=null,Ih=1,Lh=null;function Rh(e){if(!Lh){let t=e.createGain(),n=e.createWaveShaper(),r=new Float32Array(4097);for(let e=0;e<r.length;e++){let t=(e/2048-1)*3,n=Math.abs(t);r[e]=Math.sign(t)*(n<.7?n:.7+.3*Math.tanh((n-.7)/.3))}t.gain.value=1/3,n.curve=r,Lh=e.createGain(),Lh.gain.value=Ih,Lh.connect(t),t.connect(n),n.connect(e.destination)}return Lh}function zh(){return Fh||=new(window.AudioContext||window.webkitAudioContext),Fh}function Bh(){Fh&&Fh.state===`suspended`&&Fh.resume()}function Vh(e,t,n,r,i){let a=zh(),o=Math.ceil(a.sampleRate*e),s=a.createBuffer(1,o,a.sampleRate),c=s.getChannelData(0);for(let e=0;e<o;e++)c[e]=Math.random()*2-1;let l=a.createBufferSource();l.buffer=s;let u=a.createBiquadFilter();u.type=`lowpass`,u.frequency.setValueAtTime(t,a.currentTime),u.frequency.exponentialRampToValueAtTime(Math.max(n,20),a.currentTime+e);let d=a.createGain();d.gain.setValueAtTime(r,a.currentTime),d.gain.exponentialRampToValueAtTime(Math.max(i,1e-4),a.currentTime+e),l.connect(u),u.connect(d),d.connect(Rh(a)),l.start()}function Hh(e,t,n){let r=zh(),i=r.createOscillator(),a=r.createGain();i.frequency.value=e,i.type=`sine`,a.gain.setValueAtTime(n,r.currentTime),a.gain.exponentialRampToValueAtTime(1e-4,r.currentTime+t),i.connect(a),a.connect(Rh(r)),i.start(),i.stop(r.currentTime+t)}function Uh(e,t,n,r,i){let a=zh(),o=a.createOscillator(),s=a.createGain();o.type=e,o.frequency.setValueAtTime(t,a.currentTime),o.frequency.exponentialRampToValueAtTime(Math.max(n,20),a.currentTime+r),s.gain.setValueAtTime(i,a.currentTime),s.gain.exponentialRampToValueAtTime(1e-4,a.currentTime+r),o.connect(s),s.connect(Rh(a)),o.start(),o.stop(a.currentTime+r)}var Wh=null,J={resume:Bh,preload(){Ah.forEach(Mh)},setVolume(e){Ih=Math.max(0,Math.min(1,e)),Lh&&Lh.gain.setTargetAtTime(Ih,Fh.currentTime,.05)},rifleShot(){Bh(),!Ph(`ranger_rifle_fire`,.7)&&(Vh(.14,5500,120,1,.001),Vh(.04,1e4,3e3,.6,.001),Hh(95,.1,.45),Hh(480,.04,.18))},eclipseShot(){Bh(),Uh(`triangle`,1500,260,.17,.5),Uh(`sawtooth`,620,170,.12,.2),Vh(.09,5200,900,.55,.001),Hh(110,.12,.6)},carbineShot(){Bh(),Vh(.17,6500,300,1,.001),Uh(`triangle`,900,300,.1,.3),Hh(120,.13,.65)},voidShot(){Bh(),Uh(`sine`,420,38,.5,.9),Uh(`triangle`,1300,120,.22,.3),Vh(.2,2600,120,.8,.001)},hum(e,t){if(!Wh&&e<=0)return;let n=zh();if(!Wh){let e=n.createGain(),r=n.createBiquadFilter();e.gain.value=0,r.type=`lowpass`,r.frequency.value=1400;let i=[[`sawtooth`,1],[`sine`,2.01]].map(([e,i])=>{let a=n.createOscillator();return a.type=e,a.frequency.value=t*i,a.connect(r),a.start(),[a,i]});r.connect(e),e.connect(Rh(n)),Wh={gain:e,osc:i}}if(Wh.gain.gain.setTargetAtTime(e*.34,n.currentTime,.025),e>0)for(let[e,r]of Wh.osc)e.frequency.setTargetAtTime(t*r,n.currentTime,.03);else{let e=Wh;Wh=null;for(let[t]of e.osc)t.stop(n.currentTime+.2);e.osc[0][0].onended=()=>e.gain.disconnect()}},moonRifleShot(){Bh(),!Ph(`moon_rifle_fire`,1.8)&&(Vh(.22,2400,60,1.4,.001),Vh(.08,6e3,800,.5,.001),Hh(55,.18,.65),Hh(280,.06,.22))},starGunShot(){Bh(),!Ph(`star_gun_fire`,.65)&&(Uh(`sawtooth`,1200,400,.07,.2),Vh(.05,9e3,4e3,.25,.001),Hh(650,.04,.15))},shotgunBlast(){Bh(),!Ph(`moon_shotgun_fire`,2.5)&&(Vh(.24,4e3,80,1.6,.001),Vh(.12,1200,200,.9,.001),Hh(70,.15,.55),Hh(160,.08,.28))},craterBlast(){Bh(),!Ph(`crater_maker_fire`,.9)&&(Vh(.4,800,30,2,.001),Vh(.18,2500,100,1.1,.001),Hh(35,.32,.85),Hh(70,.2,.5),Hh(140,.1,.25))},grenadeThrow(){Bh(),Hh(2400,.04,.16),Vh(.16,1800,500,.22,.001)},climb(){Bh(),Vh(.09,900,200,.3,.001),setTimeout(()=>Vh(.2,500,120,.22,.02),170)},grenadeBounce(e=1){Bh(),Hh(1150,.05,.22*e),Hh(620,.07,.16*e)},explosion(e=0){Bh();let t=1/(1+e/14);Vh(1.1,2600*t+300,30,2.2*t,.001),Vh(.12,7e3*t+400,300,1.4*t,.001),Uh(`sine`,110,26,.7,1.3*t)},coverBreak(e=0){Bh();let t=1/(1+e/10);Vh(.45,3200,160,.9*t,.001),Uh(`triangle`,240,50,.3,.5*t)},minigunSpinUp(){Bh(),!Ph(`meteor_minigun_spinup`,.75)&&(Uh(`sawtooth`,110,620,.55,.25),Uh(`square`,80,440,.55,.12))},minigunFire(){Bh(),!Ph(`meteor_minigun_fire`,1.2)&&(Vh(.07,3e3,350,.55,.001),Hh(130,.05,.28))},sniperCharge(){Bh(),!Ph(`moon_sniper_charge`,.7)&&(Uh(`sine`,280,1400,.35,.2),Uh(`triangle`,200,900,.35,.12))},sniperCrack(){Bh(),!Ph(`moon_sniper_fire`,.85)&&(Vh(.08,12e3,3e3,1.3,.001),Vh(.28,2200,50,.6,.001),Hh(180,.28,.4),Hh(360,.16,.22),Hh(90,.12,.55))},pistolPop(){Bh(),!Ph(`moon_pistol_fire`,1.4)&&(Vh(.09,7e3,600,.75,.001),Vh(.04,12e3,4e3,.35,.001),Hh(220,.06,.3))},knifeSwing(){Bh(),!Ph(`space_knife_swing`,.7)&&(Uh(`sine`,900,180,.2,.15),Uh(`sawtooth`,600,120,.2,.08),Vh(.1,6e3,1e3,.12,.001))},knifeHit(){Bh(),Vh(.05,1e4,2e3,.9,.001),Uh(`sawtooth`,800,100,.18,.2),Hh(580,.08,.28)},gunshot(){Bh(),Vh(.18,3500,80,1.2,.001),Vh(.06,8e3,2e3,.7,.001),Hh(80,.12,.5)},hitBody(){Bh(),!Ph(`impact_body`,.6)&&(Vh(.06,3e3,800,.35,.001),Hh(320,.05,.2))},hitHead(){Bh(),!Ph(`impact_head`,.7)&&(Vh(.07,5e3,1200,.55,.001),Hh(680,.06,.35),Hh(340,.08,.2))},hitMarker(){Bh(),Vh(.025,9e3,5e3,.28,.001),Hh(1800,.03,.12)},hitMarkerHead(){Bh(),Hh(2600,.12,.2),Hh(3900,.08,.1),Vh(.02,12e3,7e3,.22,.001)},killConfirm(e=!1){Bh(),Hh(90,.16,.55),Vh(.05,2500,400,.4,.001),Uh(`triangle`,520,e?1560:1040,.14,.16)},dryFire(){Bh(),Hh(900,.04,.15),Hh(600,.03,.1)},reload(){Bh(),!Ph(`ranger_rifle_reload`,.65)&&(Vh(.04,6e3,3e3,.3,.001),Hh(420,.05,.18))},reloadEnergy(){Bh(),!Ph(`ranger_rifle_reload`,.6)&&(Vh(.03,9e3,4e3,.25,.001),Hh(580,.04,.18),setTimeout(()=>{Bh(),Vh(.04,4e3,2e3,.22,.001),Hh(320,.05,.14)},180))},incomingShot(){Bh(),Vh(.1,1800,200,.18,.001)},healthPickup(){Bh(),Hh(520,.1,.28),setTimeout(()=>{Bh(),Hh(780,.1,.2)},80)}},Gh={lifeline_carbine:2e3,eclipse_rifle:3e3,nebula_beam:3e3,void_cannon:4e3},Kh=[{id:`trait_dash`,name:`Dash`,price:1e3,cooldown:10,desc:`An 8 metre burst the way you are moving`},{id:`trait_adrenaline`,name:`Adrenaline Shot`,price:1e3,cooldown:18,desc:`+50 shield that fades over 6 seconds`},{id:`trait_frag`,name:`Frag Grenade`,price:1500,cooldown:16,desc:`A bouncing grenade, for any class`},{id:`trait_shockwave`,name:`Shockwave`,price:1500,cooldown:18,desc:`Hurts and pushes back enemies within 6 metres`},{id:`trait_phase`,name:`Phase Shift`,price:2e3,cooldown:20,desc:`Nothing can hurt you for 1.5 seconds`},{id:`trait_ghost`,name:`Ghost Mode`,price:2500,cooldown:40,desc:`Enemies lose sight of you for 6 seconds`}],qh={rare:{name:`Rare`,price:500,color:`#5b9dff`},epic:{name:`Epic`,price:1200,color:`#c07bff`},legendary:{name:`Legendary`,price:2500,color:`#ffb02e`}},Jh={ranger_rifle:{rare:[`Void Purple`,4460902,11141375],epic:[`Carbon Ice`,1778736,10479871],legendary:[`Solar Flare`,8006144,16746496]},moon_rifle:{rare:[`Acid Green`,1849884,4521728],epic:[`Deep Sea`,407114,57552],legendary:[`Magma Forge`,5903365,16726528]},moon_sniper:{rare:[`Ghost White`,13421789,16777215],epic:[`Sun Shot`,7031296,16763904],legendary:[`Dark Matter`,657948,8913151]},eclipse_rifle:{rare:[`Coral Reef`,8007482,16747110],epic:[`Toxic Bloom`,2050578,10354432],legendary:[`Total Eclipse`,526348,16761405]},star_gun:{rare:[`Arctic White`,11189196,15658751],epic:[`Aurora`,870972,6750122],legendary:[`Supernova`,6962176,16755200]},moon_pistol:{rare:[`Rose Gold`,10114400,16746649],epic:[`Night Market`,2756688,16727504],legendary:[`Quantum`,12362,65484]},lifeline_carbine:{rare:[`Field Mint`,3107669,8257486],epic:[`Heartbeat`,5902114,16730734],legendary:[`First Light`,11569722,16773288]},nebula_beam:{rare:[`Blue Giant`,1194618,6732031],epic:[`Ember Cloud`,6956048,16742958],legendary:[`Pulsar`,12896736,16735472]},meteor_minigun:{rare:[`Storm Grey`,4874101,8965375],epic:[`Volcano`,4852742,16723968],legendary:[`Sun Eater`,3803733,16729343]},moon_shotgun:{rare:[`Midnight Black`,1118481,48127],epic:[`Acid Rain`,2900488,11206400],legendary:[`Blood Moon`,5570591,16711782]},crater_maker:{rare:[`Toxic Yellow`,5919232,14548736],epic:[`Glacier`,4025734,11071743],legendary:[`Inferno`,6687232,16722432]},void_cannon:{rare:[`Moss`,3493919,10936410],epic:[`Ice Core`,2776970,9101311],legendary:[`Black Star`,394760,16726843]}},Yh=e=>Object.entries(Jh[e]??{}).map(([t,[n,r,i]])=>({id:`${e}_${t}`,tier:qh[t].name,name:n,price:qh[t].price,color:qh[t].color,body:r,emissive:i}));function Xh(e){return e.startsWith(`gun_`)?Gh[e.slice(4)]??0:e.startsWith(`trait_`)?Kh.find(t=>t.id===e)?.price??0:qh[e.slice(e.lastIndexOf(`_`)+1)]?.price??0}var Zh=`mr_equipped_v1`;function Qh(){try{let e=JSON.parse(localStorage.getItem(Zh)||`null`);if(e&&typeof e==`object`)return{skins:e.skins&&typeof e.skins==`object`?e.skins:{},trait:e.trait??null}}catch{}return{skins:{},trait:null}}var $h=class{constructor(){this._on=Qh(),this._listeners=new Set}owns(){return!0}ownsGun(e){return this.owns(`gun_${e}`)}skins(e){return Yh(e)}skin(e){let t=this._on.skins[e];return t&&this.owns(t)?this.skins(e).find(e=>e.id===t)??null:null}setSkin(e,t){return t&&(!this.owns(t)||!this.skins(e).some(e=>e.id===t))?!1:(this._on.skins[e]=t||null,this._save(),!0)}trait(){return this._on.trait&&this.owns(this._on.trait)?Kh.find(e=>e.id===this._on.trait)??null:null}setTrait(e){return e&&!(Kh.some(t=>t.id===e)&&this.owns(e))?!1:(this._on.trait=e||null,this._save(),!0)}onChange(e){return this._listeners.add(e),()=>this._listeners.delete(e)}_changed(){for(let e of this._listeners)e()}_save(){try{localStorage.setItem(Zh,JSON.stringify(this._on))}catch{}this._changed()}},eg=`fox_session`,tg=`mr_wallet_pick`;function ng(){try{let e=JSON.parse(localStorage.getItem(eg)||`null`);return!e||!e.token||!e.wallet||!(e.expires>Date.now())?null:e}catch{return null}}function rg(e){let t=``;for(let n of new Uint8Array(e))t+=String.fromCharCode(n);return btoa(t)}var ig=new class{constructor(){this._session=ng(),this._entry=null,this.list=[]}get publicKey(){return this._session?.wallet??null}get isConnected(){return!!this._session}getSession(){return this._session?.token??null}get rememberedPick(){try{return localStorage.getItem(tg)}catch{return null}}forgetPick(){try{localStorage.removeItem(tg)}catch{}}discover(){let e=[],t=(...t)=>{for(let n of t)n?.features?.[`standard:connect`]&&(n.chains||[]).some(e=>String(e).startsWith(`solana`))&&e.push({kind:`standard`,name:n.name,icon:n.icon,w:n})};try{window.addEventListener(`wallet-standard:register-wallet`,e=>{try{e.detail({register:t})}catch{}}),window.dispatchEvent(new CustomEvent(`wallet-standard:app-ready`,{detail:{register:t}}))}catch{}let n=new Set(e.map(e=>e.name));for(let[t,r]of[[`Solflare`,window.solflare],[`Backpack`,window.backpack],[`Glow`,window.glow],[`Jupiter`,window.jupiter]])r&&typeof r.connect==`function`&&!n.has(t)&&(n.add(t),e.push({kind:`injected`,name:t,icon:r.icon||null,w:r}));let r=window.solana;if(r&&typeof r.connect==`function`&&!e.some(e=>e.w===r)){let t=r.name||r.isSolflare&&`Solflare`||r.isBackpack&&`Backpack`||null;(t||r.icon)&&e.push({kind:`injected`,name:t||`Browser wallet`,icon:r.icon||null,w:r})}return this.list=e,e}async connect(e){if(!e)throw Error(`Choose a wallet first.`);let t;if(e.kind===`standard`){let n=(await e.w.features[`standard:connect`].connect())?.accounts?.[0]??e.w.accounts?.[0];if(!n)throw Error(`The wallet did not share an account.`);e.account=n,t=n.address}else if(t=((await e.w.connect())?.publicKey??e.w.publicKey)?.toString(),!t)throw Error(`The wallet did not share an account.`);this._entry=e;try{localStorage.setItem(tg,e.name)}catch{}return await this._signIn(e,t),t}async _signMessage(e,t){let n=new TextEncoder().encode(t);if(e.kind===`standard`){let t=e.w.features[`solana:signMessage`];if(!t)throw Error(`This wallet cannot sign messages.`);return(await t.signMessage({account:e.account,message:n}))[0].signature}let r=await e.w.signMessage(n,`utf8`);return r.signature??r}async _signIn(e,t){let n=await this._post(`/api/nonce`,{wallet:t});if(!n?.message||!n?.nonce)throw Error(`Could not start sign-in. Try again in a moment.`);let r=rg(await this._signMessage(e,n.message)),i=await this._post(`/api/session`,{wallet:t,nonce:n.nonce,signature:r});if(!i?.token)throw Error(`Sign-in was not accepted.`);this._session={token:i.token,expires:i.expires,wallet:t};try{localStorage.setItem(eg,JSON.stringify(this._session))}catch{}}async _post(e,t){try{let n=await fetch(`${Sh}${e}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)});return n.ok?n.json():null}catch{return null}}async disconnect(){try{await this._entry?.w?.disconnect?.()}catch{}this._entry=null,this._session=null;try{localStorage.removeItem(eg)}catch{}}async api(e,{method:t=`GET`,body:n}={}){let r=this.getSession();if(!r)return{ok:!1,status:401,data:{error:`not signed in`}};try{let i=await fetch(`${Sh}${e}`,{method:t,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${r}`},body:n===void 0?void 0:JSON.stringify(n)}),a=await i.json().catch(()=>({}));if(i.status===401){this._session=null;try{localStorage.removeItem(eg)}catch{}}return{ok:i.ok,status:i.status,data:a}}catch{return{ok:!1,status:0,data:{error:`Server unreachable. Try again.`}}}}},ag=`mr_unlocks_v1`,Y=new class extends $h{constructor(){super(),this.points=null,this._items=new Set,this._holder=null;try{let e=JSON.parse(localStorage.getItem(ag)||`null`);e?.wallet&&e.wallet===ig.publicKey&&Array.isArray(e.items)&&(this._items=new Set(e.items))}catch{}}owns(e){return e.endsWith(`_holder`)?!!this._holder&&this._holder===ig.publicKey:Xh(e)===0||ig.isConnected&&this._items.has(e)}skins(e){return[...Yh(e),{id:`${e}_holder`,tier:`Holder`,name:`Ranger Elite`,price:0,color:`#00e6c3`,body:872266,emissive:65484}]}setHolder(e){this._holder=e,this._changed()}lockedText(e){return e.endsWith(`_holder`)?`Moon Ranger holders`:`${Xh(e).toLocaleString(`en-US`)} Fox Points`}async refresh(){let e=ig.publicKey;if(!e){this.points=null,this._items=new Set,this._changed();return}let t=await ig.api(`/api/game/shop/owned`);ig.publicKey===e?(t.ok&&(this.points=t.data.points??0,this._items=new Set(t.data.items??[]),this._cache(e)),this._changed()):ig.isConnected||(this.points=null,this._changed())}async buy(e,t){if(this.owns(e))return{ok:!0,text:`${t} is already yours.`};let n=ig.publicKey;if(!n)return{ok:!1,text:`Sign in with your wallet in the main menu to spend Fox Points.`};let r=await ig.api(`/api/game/shop/purchase`,{method:`POST`,body:{item_id:e}});return r.ok||r.data?.error===`already_owned`?(ig.publicKey===n&&(this._items.add(e),typeof r.data?.points==`number`&&(this.points=r.data.points),this._cache(n),this._changed()),{ok:!0,text:r.ok?`${t} unlocked.`:`${t} is already yours.`}):r.data?.error===`not_enough_points`?(this.points=r.data.points??this.points,this._changed(),{ok:!1,text:`${t} costs ${Xh(e).toLocaleString(`en-US`)} Fox Points and you have ${(this.points??0).toLocaleString(`en-US`)}. Points still in review cannot be spent yet.`}):r.status===401?(this._changed(),{ok:!1,text:`Your sign-in expired. Sign in again from the main menu.`}):(await this.refresh(),this.owns(e)?{ok:!0,text:`${t} unlocked.`}:{ok:!1,text:`That did not go through. Check your balance, then try again.`})}_cache(e){try{localStorage.setItem(ag,JSON.stringify({wallet:e,items:[...this._items]}))}catch{}}},og=`
#skin-selector {
  position: fixed; top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(5,5,15,0.92);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 6px;
  padding: 20px 24px;
  width: 380px;
  font-family: 'Courier New', monospace;
  color: #cce;
  z-index: 200;
  display: none;
}
#skin-selector.visible { display: block; }
#skin-selector h3 {
  font-size: 12px; letter-spacing: 3px; text-transform: uppercase;
  opacity: 0.45; margin: 0 0 14px;
}
.skin-card {
  display: flex; align-items: center; gap: 12px; width: 100%; box-sizing: border-box;
  padding: 10px 12px; margin-bottom: 8px; border-radius: 4px; cursor: pointer;
  border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04);
  color: inherit; font: inherit; text-align: left;
}
.skin-card:hover:enabled { background: rgba(255,255,255,0.1); }
.skin-card.active { border-color: #ffcc44; }
.skin-card:disabled { opacity: 0.55; cursor: default; }
.skin-swatch { width: 34px; height: 28px; border-radius: 4px; flex-shrink: 0; }
.skin-name { flex: 1; font-size: 13px; font-weight: bold; }
.skin-tier { font-size: 11px; }
#skin-close {
  display: block; margin: 14px auto 0; padding: 7px 22px;
  background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.2);
  color: #cce; font-family: inherit; font-size: 11px; letter-spacing: 2px;
  text-transform: uppercase; cursor: pointer; border-radius: 3px;
}
#skin-close:hover { background: rgba(255,255,255,0.13); }
`,sg=null,cg=null;function lg(){if(sg)return;let e=document.createElement(`style`);e.textContent=og,document.head.appendChild(e),sg=document.createElement(`div`),sg.id=`skin-selector`,document.body.appendChild(sg)}var ug=e=>`#${e.toString(16).padStart(6,`0`)}`;function dg(e,t,n){lg(),cg=n;let r=()=>{let n=Y.skin(e),i=document.createElement(`h3`);i.textContent=`Gun skins`;let a=[null,...Y.skins(e)].map(i=>{let a=!i||Y.owns(i.id),o=document.createElement(`button`);o.className=`skin-card`+((n?.id??null)===(i?.id??null)?` active`:``),o.disabled=!a;let s=document.createElement(`span`);s.className=`skin-swatch`,s.style.background=i?`linear-gradient(135deg, ${ug(i.body)} 50%, ${ug(i.emissive)} 50%)`:`linear-gradient(135deg, #3a465e 50%, #9fc4ff 50%)`;let c=document.createElement(`span`);c.className=`skin-name`,c.textContent=i?.name??`Standard`;let l=document.createElement(`span`);return l.className=`skin-tier`,l.style.color=i?.color??`#9fb4dc`,l.textContent=a?i?.tier??`Free`:Y.lockedText(i.id),o.append(s,c,l),o.addEventListener(`click`,()=>{Y.setSkin(e,i?.id??null)&&(t?.(Y.skin(e)),r())}),o}),o=document.createElement(`button`);o.id=`skin-close`,o.textContent=`Close`,o.addEventListener(`click`,fg),sg.replaceChildren(i,...a,o)};r(),sg.classList.add(`visible`)}function fg(){sg?.classList.remove(`visible`),cg?.()}function pg(){return sg?.classList.contains(`visible`)??!1}var mg={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},hg=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},gg=new Nt(-1,1,1,-1,0,1),_g=new class extends mt{constructor(){super(),this.setAttribute(`position`,new ye([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new ye([0,2,0,0,2,0],2))}},vg=class{constructor(e){this._mesh=new z(_g,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,gg)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},yg=class extends hg{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof k?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=E.clone(e.uniforms),this.material=new k({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new vg(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},bg=class extends hg{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},xg=class extends hg{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Sg=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new Ct);this._width=n.width,this._height=n.height,t=new Me(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:gt}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new yg(mg),this.copyPass.material.blending=0,this.timer=new be}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}bg!==void 0&&(r instanceof bg?n=!0:r instanceof xg&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new Ct);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Cg=class extends hg{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new B}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},wg={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new B(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},Tg=class e extends hg{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new Ct(256,256):new Ct(e.x,e.y),this.clearColor=new B(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Me(i,a,{type:gt,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new Me(i,a,{type:gt,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new Me(i,a,{type:gt,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=wg;this.highPassUniforms=E.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new k({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new Ct(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=E.clone(mg.uniforms),this.blendMaterial=new k({uniforms:this.copyUniforms,vertexShader:mg.vertexShader,fragmentShader:mg.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new B,this._oldClearAlpha=1,this._basic=new L,this._fsQuad=new vg(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new Ct(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new k({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new Ct(.5,.5)},direction:{value:new Ct(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new k({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Tg.BlurDirectionX=new Ct(1,0),Tg.BlurDirectionY=new Ct(0,1);var Eg={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},Dg=class extends hg{constructor(){super(),this.isOutputPass=!0,this.uniforms=E.clone(Eg.uniforms),this.material=new ke({name:Eg.name,uniforms:this.uniforms,vertexShader:Eg.vertexShader,fragmentShader:Eg.fragmentShader}),this._fsQuad=new vg(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},fe.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Og=class extends et{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new P;e.deleteAttribute(`uv`);let t=new At({side:1}),n=new At,r=new it(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new z(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new se(e,n,6),o=new f;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new z(e,kg(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new z(e,kg(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new z(e,kg(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new z(e,kg(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new z(e,kg(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let p=new z(e,kg(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function kg(e){return new j({color:0,emissive:16777215,emissiveIntensity:e})}var Ag=class{constructor(e,t,n){this.renderer=e,e.toneMapping=4,e.toneMappingExposure=.85,e.outputColorSpace=rt;let r=new mn(e);t.environment=r.fromScene(new Og,.04).texture,t.environmentIntensity=.25,r.dispose();let i=window.innerWidth,a=window.innerHeight;this.composer=new Sg(e),this.composer.addPass(new Cg(t,n)),this.bloom=new Tg(new Ct(i/2,a/2),.38,.22,.92),this.composer.addPass(this.bloom),this.composer.addPass(new Dg),this.autoScale=1,this._ratio=e.getPixelRatio(),this._time=this._frames=this._slow=0}get quality(){return Va.quality}set quality(e){Va.quality=e}setSize(e,t){this.composer.setSize(e,t),this.bloom.resolution.set(e/2,t/2)}renderView(e,t,n){let r=this.composer.passes[0],i=[r.scene,r.camera];r.scene=e,r.camera=t,this.bloom.strength=.38*Va.glow,this.quality>=2?this.composer.render(n):this.renderer.render(e,t),[r.scene,r.camera]=i}render(e){this._govern(e),this.bloom.strength=.38*Va.glow,this.quality>=2?this.composer.render(e):this.renderer.render(this.composer.passes[0].scene,this.composer.passes[0].camera)}setPixelRatio(e){this._ratio=e,this._applyRatio()}_applyRatio(){let e=this._ratio*this.autoScale;this.renderer.setPixelRatio(e),this.composer.setPixelRatio(e)}_govern(e){if(this._time+=e,this._frames++,this._time<1)return;let t=this._frames/this._time;if(this._time=this._frames=0,this._slow=t<50?this._slow+1:0,!(this._slow<2)){if(this._slow=0,this.autoScale>.6)this.autoScale=Math.max(.6,this.autoScale-.13),this._applyRatio();else if(Va.mirror)Va.mirror=!1;else if(this.quality>0)this.quality--,this.quality===0&&(this.renderer.shadowMap.enabled=!1);else return;console.info(`[PostFX] ${Math.round(t)} fps: sharpness ${this.autoScale.toFixed(2)}, quality ${this.quality}`)}}},jg=n({FoxAnimator:()=>Yg}),Mg=new R(0,0,1),Ng=new R(1,0,0),Pg=new R(0,1,0),Fg=new te,Ig=new te,Lg=new te,Rg=2,zg=4.2,Bg=.35,Vg=.25,Hg=.12,Ug=.08,Wg=[`forward`,`forward_left`,`left`,`backward_left`,`backward`,`backward_right`,`right`,`forward_right`],Gg=/^(jump_up|jump_down|turn_90_|crouching_turn_90_|death_)/,Kg=null;function qg(){return Kg||=vt(`animations`,`animations`).then(e=>{if(!e)throw Error(`assets/animations/animations.glb missing`);return new Map(e.animations.map(e=>[e.name,e]))}),Kg}function Jg(e,t){return Wg[(Math.round(Math.atan2(e,t)/(Math.PI/4))+8)%8]}var Yg=class{constructor(e,{onTurnComplete:t}={}){this._model=e,this._mixer=new Fe(e),this._clips=null,this._actions=new Map,this._current=null,this._oneShot=null,this._dead=!1,this._airborne=!1,this._turnSign=0,this._onTurnComplete=t??null,this._input={vx:0,vz:0,crouch:!1,aiming:!1,airborne:!1,vy:0},this._bones={},e.traverse(e=>{e.name&&e.name.startsWith(`mixamorig`)&&(this._bones[e.name]=e)}),this._bindQ={};for(let[e,t]of Object.entries(this._bones))this._bindQ[e]=t.quaternion.clone();this._applyBootstrapPose(),this._mixer.addEventListener(`finished`,e=>this._onFinished(e.action.getClip().name)),qg().then(e=>{this._clips=e,!this._dead&&this._fadeTo(this._chooseGroundClip(),0)}).catch(e=>console.warn(`[FoxAnimator]`,e.message))}setInput(e){Object.assign(this._input,e)}get isTurning(){return this._turnSign!==0}get isLoaded(){return!!this._clips}playTurn(e){if(!this._clips||this._dead||this._oneShot||this._airborne)return!1;let t=`${this._input.crouch?`crouching_`:``}turn_90_${e>0?`left`:`right`}`;return this._clips.has(t)?(this._turnSign=e>0?1:-1,this._playOneShot(t,Hg),!0):!1}playDeath({headshot:e=!1,from:t=`front`,crouching:n=!1}={}){if(this._dead)return;this._dead=!0,this._turnSign=0;let r;r=e?t===`back`?[`death_from_back_headshot`]:n?[`death_crouching_headshot_front`,`death_from_front_headshot`]:[`death_from_front_headshot`]:t===`back`?[`death_from_the_back`]:t===`right`?[`death_from_right`]:t===`left`?[`death_from_the_front`,`death_from_the_back`]:[`death_from_the_front`,`death_from_right`];let i=r[Math.floor(Math.random()*r.length)],a=()=>this._playOneShot(i,Ug);this._clips?a():qg().then(a)}reset(){this._dead=!1,this._oneShot=null,this._turnSign=0,this._airborne=!1,this._mixer.stopAllAction(),this._current=null,this._applyBootstrapPose(),this._clips&&this._fadeTo(this._chooseGroundClip(),0)}triggerShoot(){this._aimHold=1.2}update(e){this._clips?(this._aimHold>0&&(this._aimHold-=e),this._dead||this._chooseClip(),this._mixer.update(e)):this._bootstrapIdle(e)}_chooseClip(){let e=this._input,t=Math.hypot(e.vx,e.vz);if(e.airborne)this._airborne?this._oneShot!==`jump_up`&&this._fadeTo(`jump_loop`,Hg):(this._airborne=!0,this._turnSign=0,this._playOneShot(`jump_up`,Hg));else{if(this._airborne){if(this._airborne=!1,t<Bg){this._playOneShot(`jump_down`,Hg);return}this._oneShot=null}if(this._oneShot){if(t<Bg)return;this._oneShot.includes(`turn_90`)&&this._cancelTurn(),this._oneShot=null}this._fadeTo(this._chooseGroundClip(),Vg)}}_chooseGroundClip(){let e=this._input,t=Math.hypot(e.vx,e.vz),n=e.aiming||this._aimHold>0;if(t<Bg)return e.crouch?n?`idle_crouching_aiming`:`idle_crouching`:n?`idle_aiming`:`idle`;let r=Jg(e.vx,e.vz);return e.crouch?`walk_crouching_${r}`:`${t<=Rg?`walk`:t<=zg?`run`:`sprint`}_${r}`}_action(e){let t=this._actions.get(e);if(t)return t;let n=this._clips.get(e);return n?(t=this._mixer.clipAction(n),Gg.test(e)&&(t.setLoop(Dt,1),t.clampWhenFinished=!0),this._actions.set(e,t),t):null}_fadeTo(e,t){if(e===this._current)return;let n=this._action(e);if(!n)return;let r=this._current?this._action(this._current):null;n.reset().setEffectiveTimeScale(1).setEffectiveWeight(1),r&&!Gg.test(this._current)&&!Gg.test(e)&&!e.startsWith(`idle`)&&!this._current.startsWith(`idle`)&&(n.time=r.time/r.getClip().duration*n.getClip().duration),n.play(),r&&t>0?r.crossFadeTo(n,t,!1):r&&r.stop(),this._current=e}_playOneShot(e,t){this._oneShot=e,this._current=null;let n=this._lastPlaying(),r=this._action(e);r?(r.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play(),n&&n!==r&&n.crossFadeTo(r,t,!1),this._current=e):this._oneShot=null}_lastPlaying(){for(let e of this._actions.values())if(e.isRunning()&&e.getEffectiveWeight()>.5)return e;return null}_onFinished(e){if(!(this._dead||e!==this._oneShot)){if(e.includes(`turn_90`)){let e=this._turnSign;this._turnSign=0,this._oneShot=null,this._onTurnComplete?.(e*Math.PI/2),this._mixer.stopAllAction(),this._current=null,this._fadeTo(this._chooseGroundClip(),0)}else e===`jump_up`?(this._oneShot=null,this._fadeTo(`jump_loop`,Hg)):(this._oneShot=null,this._fadeTo(this._chooseGroundClip(),Vg))}}_cancelTurn(){this._turnSign=0}_applyBootstrapPose(){for(let[e,t]of Object.entries(this._bindQ))this._bones[e].quaternion.copy(t);this._rotateInModelSpace(`mixamorigLeftArm`,Mg,-1.15),this._rotateInModelSpace(`mixamorigRightArm`,Mg,1.15)}_bootstrapIdle(e){this._t=(this._t??0)+e,this._applyBootstrapPose(),this._rotateInModelSpace(`mixamorigSpine`,Ng,Math.sin(this._t*1.2)*.02),this._rotateInModelSpace(`mixamorigHead`,Pg,Math.sin(this._t*.45)*.06)}_rotateInModelSpace(e,t,n){let r=this._bones[e];if(!r)return;this._model.updateMatrixWorld(!0);let i=this._model.getWorldQuaternion(Fg),a=r.parent.getWorldQuaternion(Ig),o=Lg.setFromAxisAngle(t,n).premultiply(i).multiply(i.clone().invert()),s=a.clone().invert().multiply(o).multiply(a);r.quaternion.premultiply(s)}},Xg=32,Zg=3.7,Qg=2.75,$g=new R(0,1.18,0),e_=792112,t_=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),n_=e=>1-(1-e)**3,r_=class{constructor({renderer:e,postfx:t,environment:n,area:r,makeGun:i,reducedMotion:a}){Object.assign(this,{renderer:e,postfx:t,area:r,makeGun:i,reducedMotion:a}),this.scene=new et,this.scene.background=new B(197903),this.scene.environment=n,this.scene.environmentIntensity=.3,this.camera=new g(Xg,1,.1,400),this._accent=new B(4033535),this._target=this._accent.clone(),this._guns=new Map,this._time=0,this._gunIn=1,this._hop=0,this._mouse={x:0,y:0,sx:0,sy:0},this._onMouse=e=>{this._mouse.x=e.clientX/innerWidth-.5,this._mouse.y=e.clientY/innerHeight-.5},addEventListener(`pointermove`,this._onMouse),this._buildHangar(),this.gunSpot=new T,this.gunSpot.position.set(.98,1.28,.25),this.foxSpot=new T,this.foxSpot.position.set(-.62,.12,0),this.scene.add(this.gunSpot,this.foxSpot),this._loadFox(),this._last=performance.now(),this._frame=this._frame.bind(this),this._raf=requestAnimationFrame(this._frame)}_buildHangar(){let{scene:e}=this;this._glow=new L({color:this._accent});let t=new L({color:2845951}),n=new At({color:1449267,roughness:.42,metalness:.75}),r=new At({color:2568527,roughness:.5,metalness:.6}),i=(t,n,r,i,a)=>{let o=new z(t,n);return o.position.set(r,i,a),e.add(o),o};i(new P(40,.2,26),n,0,-.1,-6);for(let e=-9;e<=9;e++)i(new P(.02,.01,24),r,e*1.6,.005,-6);for(let e=0;e<12;e++)i(new P(32,.01,.02),r,0,.005,4-e*1.6);i(new p(1.95,2.1,.12,64),r,0,.06,0);for(let[e,n,r]of[[1.97,.016,this._glow],[1.45,.007,t]]){let t=i(new x(e,n,8,96),r,0,.125,0);t.rotation.x=Math.PI/2}this._dial=i(new Mt(1.56,1.62,72,1,0,Math.PI*1.35),new L({color:this._accent,transparent:!0,opacity:.6,side:2}),0,.128,0),this._dial.rotation.x=-Math.PI/2,this._dial.material.color=this._glow.color;for(let e=0;e<4;e++){let a=-2.5-e*3.6;for(let o of[-1,1])i(new P(.7,7,.7),r,o*6.4,3.5,a),i(new P(.06,5.6,.06),e%2?t:this._glow,o*6.02,3.1,a+.36),i(new P(.4,5.4,3),n,o*6.7,3,a-1.8);i(new P(13.5,.6,.7),r,0,6.6,a),i(new P(5,.05,.1),t,0,6.27,a+.2)}let a=i(new C(16,48,32),new At({map:c_(),color:9411517,roughness:1,metalness:0,envMapIntensity:0}),13,13,-95);a.rotation.set(.3,.6,0),this._moon=a,this._stars=this._points(700,.35,13623551,()=>[(Math.random()-.5)*220,Math.random()*90-20,-110-Math.random()*60]),this._dust=this._points(90,.018,12375295,()=>[(Math.random()-.5)*7,Math.random()*3.6,(Math.random()-.5)*5]),e.add(new w(10336511,1053471,.45));let o=new ae(16773597,1.15);o.position.set(-2.5,4,5),e.add(o),this._rim=new ae(this._accent,2.6),this._rim.position.set(3.5,2.6,-4),e.add(this._rim);let s=new ae(7314431,1.3);s.position.set(-4,2,-3),e.add(s);let c=i(new Ot(.62,32),new L({map:s_(),transparent:!0,depthWrite:!1}),-.62,.131,0);c.rotation.x=-Math.PI/2}_points(e,t,n,r){let i=new Float32Array(e*3);for(let t=0;t<e;t++)i.set(r(),t*3);let a=new mt;a.setAttribute(`position`,new ze(i,3));let o=new s(a,new tt({size:t,color:n,transparent:!0,opacity:.7,depthWrite:!1}));return this.scene.add(o),o}async _loadFox(){let e=await Xe();if(!e||this._disposed)return;let t=Ht(e.scene);t.getObjectByName(`Sun`)?.removeFromParent(),t.updateMatrixWorld(!0),t.traverse(e=>{e.isSkinnedMesh&&e.skeleton.pose()}),t.updateMatrixWorld(!0);let n=new Tt().setFromObject(t,!0),r=2/(n.max.y-n.min.y||1);t.scale.setScalar(r),t.position.y=-n.min.y*r,t.traverse(e=>{if(!e.isMesh)return;e.frustumCulled=!1,e.castShadow=e.receiveShadow=!1;let t=e.material?.name??``;/shirt/i.test(t)?e.material=kc(e.material,this._accent):/headband/i.test(t)&&(e.material=e.material.clone(),e.material.color=this._accent)}),this._suit=t,this.foxSpot.add(t),this._fox=new Yg(t)}_gun(e){if(this._guns.has(e))return this._guns.get(e);let t=new g,n=this.makeGun(e,t),r=new T;if(n.view){n.view.update(0,{ads:0,ammo:n.ammo,mag:n.magSize}),n.view.model.hands?.forEach(e=>{e.visible=!1});let e=n.view.model.kit.root;e.rotation.set(0,0,0),r.add(e),n.view.flashes.forEach(e=>{e.visible=!1})}else{let e=new T;e.add(...t.children.filter(e=>!e.isLight)),e.rotation.y=-Math.PI/2,r.add(e)}r.traverse(e=>{e.isLight&&(e.visible=!1)}),r.updateMatrixWorld(!0);let i=new Tt;r.traverse(e=>{e.isMesh&&a_(e,r)&&i.expandByObject(e)});let a=i.getSize(new R),o=i.getCenter(new R),s=new T;r.position.copy(o).negate(),s.add(r);let c={pivot:s,model:n.view?.model,scale:Math.min(1.5/a.x,.75/a.y),size:a};return this._guns.set(e,c),c}setSkin(e,t){this._gun(e).model?.applySkin(t)}picture(e,t=null,n=300,r=120){let{renderer:i}=this,{pivot:a,size:o,model:s}=this._gun(e),c=s?.skin??null;s?.applySkin(t);let l=new et;l.background=new B(e_),l.environment=this.scene.environment,l.environmentIntensity=.9;let u=new ae(16777215,3.2);u.position.set(.5,2,3);let d=new ae(8368383,3);d.position.set(-2,1.5,-2);let f=a.parent,p=[a.scale.x,a.rotation.y,a.rotation.x];a.scale.setScalar(1),a.rotation.set(.06,-.16,0),a.position.y=0,l.add(a,u,d,new w(12571391,2107456,1.4));let m=new g(12,n/r,.01,50),h=Math.max(o.y*1.25,o.x*1.12*r/n);m.position.z=h/2/Math.tan(6*Math.PI/180)+o.z,$l(56);let _=i.getPixelRatio(),v=Math.min(2,i.domElement.width/n,i.domElement.height/r);i.setViewport(0,0,n*v/_,r*v/_),i.render(l,m);let y=document.createElement(`canvas`);return y.width=Math.floor(n*v),y.height=Math.floor(r*v),y.getContext(`2d`).drawImage(i.domElement,0,i.domElement.height-r*v,n*v,r*v,0,0,n*v,r*v),i.setViewport(0,0,innerWidth,innerHeight),s?.applySkin(c),a.removeFromParent(),f&&(f.add(a),a.scale.setScalar(p[0]),a.rotation.set(p[2],p[1],0)),y}showClass({color:e,role:t}){this._target.set(e),this._foxScale=t===`tank`?1.1:t===`healer`?.95:1,this._hop=.45}showGun(e){let t=this._gun(e);this._shown!==t&&(this._shown?.pivot.removeFromParent(),this._shown=t,this.gunSpot.add(t.pivot),this._gunIn=0)}_frame(e){if(this._disposed)return;this._raf=requestAnimationFrame(this._frame);let t=Math.min(.05,(e-this._last)/1e3);this._last=e;let n=+!this.reducedMotion();this._time+=t;let r=this._time;if(this._accent.lerp(this._target,1-Math.exp(-6*t)),this._glow.color.copy(this._accent),this._rim.color.copy(this._accent),this._dial.rotation.z+=t*.25*n,this._stars.rotation.z+=t*.0025*n,this._moon.rotation.y+=t*.01*n,this._dust.position.y=Math.sin(r*.25)*.2*n,this._dust.rotation.y+=t*.02*n,this._hop=Math.max(0,this._hop-t),this._fox){let e=n*Math.sin(this._hop/.45*Math.PI)*.28;this.foxSpot.position.y=.12+e,this._fox.setInput({vx:0,vz:0,aiming:!1,airborne:e>.03,vy:this._hop>.22?2:-2}),this._fox.update(t);let i=t_(this._suit.parent.scale.x,this._foxScale??1,8,t);this.foxSpot.scale.setScalar(i),this.foxSpot.rotation.y=.3+Math.sin(r*.35)*.12*n+this._mouse.sx*.5}if(this._gunIn=Math.min(1,this._gunIn+t/.55),this._shown){let e=n_(this._gunIn),{pivot:t,scale:i}=this._shown;t.scale.setScalar(i*(.6+.4*e)),t.rotation.set(.1,.35+(n?(1-e)*-2.4+Math.sin(r*.55)*.55:0),0),t.position.y=Math.sin(r*1.3)*.03*n-(1-e)*.25}let i=this.area.getBoundingClientRect(),a=innerWidth,o=innerHeight,s=o*Math.max(Qg/Math.max(80,i.height),Zg/Math.max(80,i.width))/2/Math.tan(Xg*Math.PI/360);this._mouse.sx=t_(this._mouse.sx,this._mouse.x*n,4,t),this._mouse.sy=t_(this._mouse.sy,this._mouse.y*n,4,t);let c=this.camera;c.aspect=a/o,c.position.set($g.x+this._mouse.sx*.5,$g.y+.2-this._mouse.sy*.25,s),c.lookAt($g),c.setViewOffset(a,o,a/2-(i.left+i.width/2),o/2-(i.top+i.height/2),a,o),$l(56),this.postfx.renderView(this.scene,c,t)}dispose(){this._disposed=!0,cancelAnimationFrame(this._raf),removeEventListener(`pointermove`,this._onMouse),this.scene.traverse(e=>{(e.isMesh||e.isPoints)&&(this._suit&&i_(e,this._suit)||e.geometry.dispose())}),this.scene.clear(),this._guns.clear()}},i_=(e,t)=>{for(let n=e;n;n=n.parent)if(n===t)return!0;return!1},a_=(e,t)=>{for(let n=e;n&&n!==t;n=n.parent)if(!n.visible)return!1;return!0};function o_(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t,n(r.getContext(`2d`));let i=new Ke(r);return i.colorSpace=rt,i}var s_=()=>o_(64,64,e=>{let t=e.createRadialGradient(32,32,4,32,32,32);t.addColorStop(0,`rgba(0,0,8,0.85)`),t.addColorStop(1,`rgba(0,0,8,0)`),e.fillStyle=t,e.fillRect(0,0,64,64)}),c_=()=>o_(1024,512,e=>{e.fillStyle=`#b9bfd0`,e.fillRect(0,0,1024,512);let t=(()=>{let e=7;return()=>(e=e*16807%2147483647)/2147483647})();for(let n=0;n<26;n++)e.fillStyle=`rgba(110,118,145,${.08+t()*.14})`,e.beginPath(),e.ellipse(t()*1024,90+t()*330,40+t()*110,25+t()*60,t()*3,0,7),e.fill();for(let n=0;n<260;n++){let n=t()*1024,r=t()*512,i=2+t()**4*30;e.fillStyle=`rgba(88,96,124,0.35)`,e.beginPath(),e.arc(n,r,i,0,7),e.fill(),e.strokeStyle=`rgba(235,240,255,0.35)`,e.lineWidth=Math.max(1,i*.14),e.beginPath(),e.arc(n,r,i,2.4,5.4),e.stroke()}}),l_=`/games/moon-rangers/assets/space_station-Bxgs_JUQ.jpg`,u_=`/games/moon-rangers/assets/moon_city-ID26PAaK.jpg`,d_=220,f_=36,p_=180,m_=140,h_=28,g_=8,__=.16,v_=new R(0,0,1),y_=new R(0,1,0),b_=new Ve,x_=new te,S_=new te,C_=new R,w_=new R,T_=new R,E_=new D,D_=new Ve().makeScale(0,0,0),O_=(e,t)=>e+Math.random()*(t-e);function k_(e,t,n){let r=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return(r-Math.floor(r))*2-1}function A_(e,t){let n=document.createElement(`canvas`);n.width=n.height=e,t(n.getContext(`2d`),e);let r=new Ke(n);return r.colorSpace=rt,r}var j_=(e,t,n)=>{let r=e.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);for(let[e,t]of n)r.addColorStop(e,t);e.fillStyle=r,e.fillRect(0,0,t,t)},M_=()=>A_(64,(e,t)=>{j_(e,t,[[0,`rgba(6,8,14,1)`],[.22,`rgba(8,10,18,1)`],[.3,`rgba(196,206,226,0.85)`],[.42,`rgba(90,98,120,0.5)`],[1,`rgba(10,12,20,0)`]]),e.strokeStyle=`rgba(8,10,18,0.8)`,e.lineWidth=1.6;for(let n=0;n<7;n++){let r=n*.9+.3,i=t*(.3+.16*(n*37%10)/10);e.beginPath(),e.moveTo(t/2+Math.cos(r)*t*.14,t/2+Math.sin(r)*t*.14),e.lineTo(t/2+Math.cos(r+.15)*i,t/2+Math.sin(r+.15)*i),e.stroke()}}),N_=()=>A_(128,(e,t)=>{j_(e,t,[[0,`rgba(4,4,8,0.95)`],[.45,`rgba(8,8,14,0.75)`],[1,`rgba(8,8,14,0)`]]),e.strokeStyle=`rgba(6,6,10,0.55)`;for(let n=0;n<26;n++){let r=n/26*Math.PI*2,i=t*(.3+.19*(n*53%17)/17);e.lineWidth=2+n%4,e.beginPath(),e.moveTo(t/2+Math.cos(r)*t*.1,t/2+Math.sin(r)*t*.1),e.lineTo(t/2+Math.cos(r)*i,t/2+Math.sin(r)*i),e.stroke()}}),P_=()=>A_(64,(e,t)=>j_(e,t,[[0,`rgba(255,255,255,0.8)`],[.5,`rgba(255,255,255,0.32)`],[1,`rgba(255,255,255,0)`]])),F_=class{constructor({scene:e,map:t,onCoverChanged:n}){this.scene=e,this.map=t,this.onCoverChanged=n,this.canBreak=!0,this.share=null,this.gravity=t.moonGravity??26,this._ray=new Lt,this._ray.layers.set(1),this._holes=this._decals(d_,M_()),this._scorches=this._decals(f_,N_());let r=new P(1,1,1);this._chips=this._particles(p_,r,new At({color:8226470,roughness:.8})),this._sparks=this._particles(m_,r,new L({color:16761706}));let i=P_();this._puffs=Array.from({length:h_},()=>this._add(new O(new ue({map:i,transparent:!0,depthWrite:!1,color:9081e3}))));let a=new we(1,2);this._balls=Array.from({length:g_},()=>this._add(new z(a,new L({transparent:!0,depthWrite:!1,blending:2})))),this._nextPuff=this._nextBall=0,this.cover=new Map;for(let{collider:e,parts:n,sloped:r}of t.breakables){let{width:t,height:i,depth:a}=e.geometry.parameters;this.cover.set(e,{i:this.cover.size,collider:e,sloped:r,hp:420,stage:0,w:t,h:i,d:a,base:e.position.y-i/2,parts:n.map(e=>({...e,rest:e.mesh.geometry.attributes.position.array.slice(e.start*3,(e.start+e.count)*3)}))})}}_add(e){return e.visible=!1,e.userData.life=0,e.raycast=()=>{},this.scene.add(e),e}_instanced(e,t,n){let r=new se(t,n,e);r.instanceMatrix.setUsage(_),r.frustumCulled=!1,r.raycast=()=>{};for(let t=0;t<e;t++)r.setMatrixAt(t,D_);return this.scene.add(r),r}_decals(e,t){let n=new L({map:t,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),r=this._instanced(e,new ie(1,1),n);return r.renderOrder=1,{mesh:r,next:0,on:Array(e).fill(null)}}_particles(e,t,n){return{mesh:this._instanced(e,t,n),next:0,live:0,list:Array.from({length:e},()=>({life:0,max:1,p:new R,v:new R,r:new R,s:new R,streak:!1}))}}shot(e,t,n=25,r=.4){let i=T_.copy(t).sub(e),a=i.length();if(a<.01)return null;this._ray.set(e,i.divideScalar(a)),this._ray.far=a+r;let o=this._ray.intersectObjects(this.map.hitObjects,!1)[0];if(!o)return null;let s=o.face.normal.clone(),c=this.cover.get(o.object);return c?.sloped||this._stamp(this._holes,o.point,s,O_(.15,.24),o.object),this._burst(this._chips,o.point,s,3,{speed:3.2,size:.045,life:.8}),this._burst(this._sparks,o.point,s,3,{speed:6,size:.02,life:.22,streak:!0}),Math.random()<.5&&this._puff(o.point,.35,.5,.35),c&&this._hurt(c,n),o}trace(e,t,n){return this._ray.set(e,t),this._ray.far=n,this._ray.intersectObjects(this.map.hitObjects,!1)[0]}explode(e,t=6,{color:n=16747056,damage:r=300,echo:i=!1}={}){i||this.share?.blast(e,t,n);let a=e.clone();a.y=Math.max(.3,a.y);for(let[e,r,i]of[[t*.42,.32,n],[t*.26,.22,16773312]]){let t=this._balls[this._nextBall++%g_];t.position.copy(a),t.material.color.setHex(i),Object.assign(t.userData,{life:r,max:r,size:e}),t.visible=!0}for(let e=0;e<9;e++)this._puff(C_.set(a.x+O_(-1,1)*t*.22,a.y+O_(0,.8),a.z+O_(-1,1)*t*.22),t*O_(.22,.4),O_(.9,1.7),.55);this._burst(this._chips,a,y_,26,{speed:9,size:.1,life:3.2,spread:1.1}),this._burst(this._sparks,a,y_,34,{speed:15,size:.035,life:.5,streak:!0,spread:1.3});for(let e of[[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){this._ray.set(a,T_.set(...e)),this._ray.far=e[1]?3:t*.35;let n=this._ray.intersectObjects(this.map.hitObjects,!1)[0];n&&!this.cover.has(n.object)?this._stamp(this._scorches,n.point,n.face.normal,t*O_(.5,.65),n.object):!n&&e[1]&&this._stamp(this._scorches,C_.set(a.x,0,a.z),y_,t*.6,null)}if(!i)for(let e of this.cover.values()){let n=Math.max(0,Math.abs(a.x-e.collider.position.x)-e.w/2),i=Math.max(0,Math.abs(a.z-e.collider.position.z)-e.d/2),o=Math.hypot(n,i);o<t*.7&&this._hurt(e,r*(1-o/t))}}reset(){for(let e of this.cover.values())e.stage&&this._shape(e,0),e.collider.userData.broken&&(e.collider.userData.broken=!1,e.collider.layers.set(1)),e.hp=420,e.stage=0;for(let e of[this._holes,this._scorches])e.on.forEach((t,n)=>e.mesh.setMatrixAt(n,D_)),e.on.fill(null),e.mesh.instanceMatrix.needsUpdate=!0;this.onCoverChanged?.()}update(e){this._step(this._chips,e,this.gravity),this._step(this._sparks,e,this.gravity*.6);for(let t of this._puffs){if(!t.visible)continue;let n=t.userData;if(n.life-=e,n.life<=0){t.visible=!1;continue}let r=1-n.life/n.max;t.position.y+=e*.6,t.scale.setScalar(n.size*(.6+r*1.5)),t.material.opacity=n.alpha*(1-r)}for(let t of this._balls){if(!t.visible)continue;let n=t.userData;if(n.life-=e,n.life<=0){t.visible=!1;continue}let r=1-n.life/n.max;t.scale.setScalar(n.size*(.35+.65*Math.sqrt(r))),t.material.opacity=(1-r)*.9}}_hurt(e,t){!this.canBreak||e.hp<=0||(this.share?this.share.cover(e.i,t):this._setHp(e,e.hp-t))}setCover(e,t){this._pieces||=[...this.cover.values()];let n=this._pieces[e];n&&n.hp!==t&&this._setHp(n,t)}_setHp(e,t){e.hp=t;let n=e.hp<=0?3:e.hp<147?2:+(e.hp<294);if(n===e.stage)return;e.stage=n,this._shape(e,n);let r=C_.copy(e.collider.position).clone();this._burst(this._chips,r,y_,n===3?34:10,{speed:n===3?6:4,size:.13,life:n===3?6:2,spread:1.2,area:[e.w,e.h,e.d]});for(let t=0;t<(n===3?6:2);t++)this._puff(C_.set(r.x+O_(-.5,.5)*e.w,r.y,r.z+O_(-.5,.5)*e.d),1.3,O_(.8,1.4),.5);n<3||(e.collider.userData.broken=!0,e.collider.layers.disableAll(),this._holes.on.forEach((t,n)=>{t===e.collider&&this._holes.mesh.setMatrixAt(n,D_)}),this._holes.mesh.instanceMatrix.needsUpdate=!0,this._stamp(this._scorches,C_.set(r.x,e.base,r.z),y_,Math.max(e.w,e.d)*1.7,null),this.onCoverChanged?.(r))}_shape(e,t){let n=[0,.05,.12,.2][t],{x:r,z:i}=e.collider.position;for(let{mesh:a,start:o,count:s,rest:c}of e.parts){let l=a.geometry.attributes.position,u=l.array;for(let a=0;a<s;a++){let s=(o+a)*3,l=c[a*3],d=c[a*3+1],f=c[a*3+2],p=Math.round(l*8),m=Math.round(d*8),h=Math.round(f*8),g=(d-e.base)/e.h;u[s]=l+k_(p,m,h)*n*g-(t<3?(l-r)*n*g:-(l-r)*.12),u[s+1]=t===3?e.base+(d-e.base)*__+k_(h,p,m)*.05*g:d-Math.abs(k_(m,h,p))*n*1.4*g,u[s+2]=f+k_(h,m,p)*n*g-(t<3?(f-i)*n*g:-(f-i)*.12)}l.addUpdateRange(o*3,s*3),l.needsUpdate=!0}}_stamp(e,t,n,r,i){let a=e.next++%e.on.length;x_.setFromUnitVectors(v_,n),S_.setFromAxisAngle(v_,Math.random()*Math.PI*2),e.mesh.setMatrixAt(a,b_.compose(C_.copy(t).addScaledVector(n,.012),x_.multiply(S_),w_.setScalar(r))),e.mesh.instanceMatrix.needsUpdate=!0,e.on[a]=i}_puff(e,t,n,r){let i=this._puffs[this._nextPuff++%h_];i.position.copy(e),i.visible=!0,Object.assign(i.userData,{life:n,max:n,size:t,alpha:r})}_burst(e,t,n,r,{speed:i,size:a,life:o,spread:s=.8,streak:c=!1,area:l=null}){for(let u=0;u<r;u++){let r=e.list[e.next++%e.list.length];r.p.copy(t).addScaledVector(n,.05),l&&r.p.add(w_.set(O_(-.5,.5)*l[0],O_(-.5,.5)*l[1],O_(-.5,.5)*l[2])),r.v.set(O_(-1,1),O_(-1,1),O_(-1,1)).multiplyScalar(s).add(n).normalize().multiplyScalar(i*O_(.4,1)),r.r.set(O_(0,6),O_(0,6),O_(0,6));let u=a*O_(.5,1.4);r.s.set(u,u*(c?1:O_(.4,1)),c?u*9:u),r.life=r.max=o*O_(.7,1.2),r.streak=c}e.live=1}_step(e,t,n){e.live&&(e.live=0,e.list.forEach((r,i)=>{if(r.life<=0)return;if(r.life-=t,e.live++,r.life<=0){e.mesh.setMatrixAt(i,D_);return}r.v.y-=n*t,r.p.addScaledVector(r.v,t),r.p.y<.1&&r.v.y<0&&(r.p.y=.1,r.v.set(r.v.x*.45,-r.v.y*.3,r.v.z*.45));let a=Math.min(1,r.life/Math.min(.5,r.max));if(r.streak)x_.setFromUnitVectors(v_,T_.copy(r.v).normalize());else{let e=Math.min(1,r.v.lengthSq())*t*8;r.r.x+=e,r.r.y+=e*.7,x_.setFromEuler(E_.set(r.r.x,r.r.y,r.r.z))}e.mesh.setMatrixAt(i,b_.compose(r.p,x_,w_.copy(r.s).multiplyScalar(a)))}),e.mesh.instanceMatrix.needsUpdate=!0)}},I_=class{constructor(e,t=6){this.lights=[];for(let n=0;n<t;n++){let t=new it(16777215,0,1,2);t.userData.stamp=0,e.add(t),this.lights.push(t)}this._clock=0}dark(){for(let e of this.lights)e.intensity=0}grab(e,t,n,r){let i=this.lights.reduce((e,t)=>e.userData.stamp<=t.userData.stamp?e:t),a=++this._clock;return i.userData.stamp=a,i.color.set(e),i.intensity=t,i.distance=n,i.position.copy(r),{light:i,owns:()=>i.userData.stamp===a,release:()=>{i.userData.stamp===a&&(i.intensity=0)}}}},L_={menu:88.86617,match:88.61538,final:63.44828},R_=.3,z_=1.2,B_=.35,V_=null,H_=null,U_=.38,W_=!1,G_=null,K_=null,q_=null,J_=new Map,Y_=()=>U_*(W_?B_:1);function X_(e){let t=lt(`music`,e);return t?(J_.has(e)||(J_.set(e,fetch(t).then(e=>e.ok?e.arrayBuffer():Promise.reject(Error(`HTTP ${e.status}`)))),J_.get(e).catch(()=>J_.delete(e))),J_.get(e)):null}function Z_(e){e&&(e.gain.gain.setTargetAtTime(0,V_.currentTime,z_/4),e.source.stop(V_.currentTime+z_*1.5))}document.addEventListener(`visibilitychange`,()=>{document.hidden?V_?.suspend():V_?.resume()});var Q_={async play(e){if(G_===e)V_?.resume();else if(G_=e,V_||(V_=new(window.AudioContext||window.webkitAudioContext),H_=V_.createGain(),H_.gain.value=Y_(),H_.connect(V_.destination)),V_.resume(),K_!==e)try{let t=await X_(e);if(!t||G_!==e)return;let n=await V_.decodeAudioData(t.slice(0));if(G_!==e)return;let r=V_.createBufferSource(),i=V_.createGain();Object.assign(r,{buffer:n,loop:!0,loopStart:R_,loopEnd:R_+L_[e]}),i.gain.setValueAtTime(0,V_.currentTime),i.gain.linearRampToValueAtTime(1,V_.currentTime+(q_?z_:.4)),r.connect(i).connect(H_),r.start(),Z_(q_),q_={source:r,gain:i},K_=e}catch(t){G_===e&&(G_=K_),console.warn(`[Music]`,e,t.message)}},preload(e){X_(e)?.catch(()=>{})},hush(e){W_=e,this.setVolume(U_)},setVolume(e){U_=Math.max(0,Math.min(1,e)),H_?.gain.setTargetAtTime(Y_(),V_.currentTime,.1)},get track(){return K_}},$_=1/30,ev=3.4,tv=1.1,nv=.3,rv=24,iv=.7,av=e=>Math.atan2(Math.sin(e),Math.cos(e)),ov=(e,t,n)=>e+(t-e)*n,sv=new R(0,1,0),cv=new R,lv=new R,uv=new R,dv=new R,fv=class{constructor(e){Object.assign(this,e),this.time=0,this.playing=!1,this._frames=[],this._events=[],this._nextAt=0,this.last=null,this.view=new g(62,1,.05,600),this.view.layers.mask=this.camera.layers.mask,this._ray=new Lt,this._ray.layers.set(1);let t=new p(.03,.03,.9,5);this._tracers=Array.from({length:rv},()=>{let e=new z(t,new L);return e.visible=!1,this.scene.add(e),{mesh:e,vel:new R,left:0}}),this._nextTracer=0,this.standIn.root.visible=!1}record(e,t){if(this.time+=e,this.time<this._nextAt)return;this._nextAt=this.time+$_;let n=this.player,r=n.root.position,i=n.root.rotation.y,a=Math.cos(i+Math.PI),o=Math.sin(i+Math.PI),s=!n.dead&&{pitch:n.pitchObj.rotation.x,eye:n.pitchObj.position.y,fov:this.camera.fov,ads:this.gun().ads};this._frames.push({t:this.time,who:[{d:this.standIn,x:r.x,y:r.y,z:r.z,yaw:i+Math.PI,alive:!n.dead,hp:n.hp/n.maxHp,eyes:s,input:{vx:n.velocity.x*a-n.velocity.z*o,vz:n.velocity.x*o+n.velocity.z*a,crouch:!!n.isCrouching,airborne:!n.onGround,vy:n.velocity.y,aiming:!0}},...t.map(e=>({d:e,x:e.root.position.x,y:e.root.position.y,z:e.root.position.z,yaw:e.root.rotation.y,alive:e.alive,hp:e._bar.scale.x,input:{...e._foxAnimator?._input}}))]});let c=this.last;c&&!c.frames&&this.time>=c.t+tv&&this._keep(c);let l=(c&&!c.frames?c.t-ev:this.time-ev)-.2;for(;this._frames[0]?.t<l;)this._frames.shift();for(;this._events[0]?.t<l;)this._events.shift()}_keep(e){let t=t=>t.t>=e.t-ev&&t.t<=e.t+tv+$_;e.frames=this._frames.filter(t),e.events=this._events.filter(t)}shot(e,t,n,r,i,a=null){this._events.push({t:this.time,by:this._who(e),from:t.clone(),to:n.clone(),color:r,speed:i,sound:a})}blast(e,t,n){this._events.push({t:this.time,pos:e.clone(),radius:t,color:n})}kill(e,t){this.last={t:this.time,killer:this._who(e),victim:this._who(t)}}_who(e){return e===`player`?this.standIn:e}clear(){this._frames=[],this._events=[],this.last=null}play(e){let t=this.last;t&&!t.frames&&this._keep(t);let n=t?.frames?.[0]?.who.map(e=>e.d)??[];if(!t||t.frames.length<20||!n.includes(t.killer)||!n.includes(t.victim)||!t.killer.root.parent||!t.victim.root.parent)return!1;this.playing=!0,this._onDone=e,this._t=t.frames[0].t,this._i=0,this._began=performance.now(),this._cam=null,this._close=1,this.mine=t.killer===this.standIn&&!!t.frames.find(e=>e.t>=t.t-$_)?.who[0].eyes;let r=this.player;return this._saved={pos:r.root.position.clone(),yaw:r.root.rotation.y,pitch:r.pitchObj.rotation.x,eye:r.pitchObj.position.y,fov:this.camera.fov,gun:this.gun().view?.pose.visible},this._cast=new Map(n.map(e=>[e,{visible:e.root.visible,yaw:e.root.rotation.y,bar:e._bar.scale.x,alive:null}])),t.killer._bar.visible=!1,!this.mine&&this._saved.gun!==void 0&&(this.gun().view.pose.visible=!1),!0}get canSkip(){return this.playing&&performance.now()-this._began>iv*1e3}stop(){if(!this.playing)return;this.playing=!1,this.last.killer._bar.visible=!0;for(let e of this._tracers)e.left=0,e.mesh.visible=!1;for(let[e,t]of this._cast)e===this.standIn?e.root.visible=!1:(e.root.position.set(e._posX,e._posY,e._posZ),e.root.rotation.y=t.yaw,e.root.visible=e.alive,e._bar.scale.x=t.bar,e.alive&&e._foxAnimator?.reset());let e=this.player,t=this._saved;e.root.position.copy(t.pos),e.root.rotation.y=t.yaw,e.pitchObj.rotation.x=t.pitch,e.pitchObj.position.y=t.eye,this.camera.fov=t.fov,this.camera.updateProjectionMatrix(),t.gun!==void 0&&this.gun().view&&(this.gun().view.pose.visible=t.gun),this._onDone?.()}update(e){let t=this.last,n=t.frames,r=e*(this._t>t.t-.12&&this._t<t.t+.3?nv:1),i=this._t;if(this._t+=r,this._t>=n.at(-1).t)return this.stop();for(;n[this._i+1].t<this._t;)this._i++;let a=n[this._i],o=n[this._i+1],s=Math.max(0,Math.min(1,(this._t-a.t)/(o.t-a.t)));for(let e of a.who){let t=o.who.find(t=>t.d===e.d)??e;this._pose(e,t,Math.hypot(t.x-e.x,t.z-e.z)>4?0:s,r)}for(let[e]of this._cast)a.who.some(t=>t.d===e)||(e.root.visible=!1);this.mine?this._throughEyes(a,o,s,r):this._overShoulder(e);for(let e of t.events)e.t>i&&e.t<=this._t&&this._event(e);for(let e of this._tracers)e.left<=0||(e.left-=r,e.mesh.position.addScaledVector(e.vel,r),e.mesh.visible=e.left>0);this.world(r),this.draw(e)}draw(e){this.render(this.mine?this.camera:this.view,e)}_pose(e,t,n,r){let{d:i}=e,a=this._cast.get(i),o=i._foxAnimator;a&&(e.alive!==a.alive&&(e.alive?o?.reset():a.alive&&o?.playDeath({from:`front`,crouching:e.input.crouch}),a.down=a.alive?0:9,a.alive=e.alive),a.down+=r,i.root.visible=(e.alive||a.down<2.5)&&!(i===this.standIn&&this.mine),i.root.position.set(ov(e.x,t.x,n),ov(e.y,t.y,n),ov(e.z,t.z,n)),i.root.rotation.y=e.yaw+av(t.yaw-e.yaw)*n,i._bar.scale.x=Math.max(.01,e.hp),o&&(e.alive&&o.setInput(e.input),o.update(r)))}_throughEyes(e,t,n,r){let i=this.player,a=e.who[0],o=t.who[0],s=a.eyes,c=o.eyes||s;s&&(i.root.position.copy(this.standIn.root.position),i.root.rotation.y=this.standIn.root.rotation.y-Math.PI,i.pitchObj.rotation.x=ov(s.pitch,c.pitch,n),i.pitchObj.position.y=ov(s.eye,c.eye,n),this.camera.fov=ov(s.fov,c.fov,n)*ov(this._zoom(r),1,ov(s.ads,c.ads,n)),this.camera.updateProjectionMatrix(),this.gun().view?.update(r,{ads:ov(s.ads,c.ads,n),ammo:10,mag:30,onGround:!a.input.airborne,speed:Math.hypot(a.input.vx,a.input.vz),yaw:i.root.rotation.y}))}_zoom(e){let{t,killer:n,victim:r}=this.last,i=n.root.position.distanceTo(r.root.position),a=this._t>t-1.4?Math.max(.42,Math.min(1,14/i)):1;return this._close+=(a-this._close)*(1-Math.exp(-e*4))}_overShoulder(e){let t=cv.copy(this.last.killer.root.position),n=lv.copy(this.last.victim.root.position),r=uv.copy(n).sub(t).setY(0),i=r.length(),a=this.last.killer.root.rotation.y;i<1.5&&r.set(Math.sin(a),0,Math.cos(a)),r.normalize();let o=t.clone().setY(t.y+1.75),s=dv.set(-r.z,0,r.x).multiplyScalar(1.15).addScaledVector(r,-2.5).setY(.55),c=s.length();s.normalize(),this._ray.set(o,s),this._ray.far=c+.3;let l=this._ray.intersectObjects(this.solids(),!1)[0],u=o.addScaledVector(s,l?Math.max(.35,l.distance-.3):c),d=t.clone().addScaledVector(r,5).setY(t.y+1.4).lerp(n.setY(n.y+1.1),.8);this._cam||={spot:u.clone(),look:d.clone()};let f=1-Math.exp(-e*7);this._cam.spot.lerp(u,f),this._cam.look.lerp(d,f),this.view.position.copy(this._cam.spot),this.view.lookAt(this._cam.look),this.view.fov=62*this._zoom(e),this.view.aspect=this.camera.aspect,this.view.updateProjectionMatrix()}_event(e){if(e.radius)return this.boom(e.pos,e.radius,e.color);let t=this.mine&&e.by===this.standIn&&this.gun().view;t&&e.sound&&t.fire(),e.sound&&(e.by===this.last.killer||e.by===this.last.victim)&&this.sound(e.sound);let n=this._tracers[this._nextTracer++%rv],r=t?t.muzzleWorld(cv):cv.copy(e.from),i=lv.copy(e.to).sub(r),a=i.length();a<.5||(i.divideScalar(a),n.mesh.material.color.set(e.color),n.mesh.position.copy(r),n.mesh.quaternion.setFromUnitVectors(sv,i),n.vel.copy(i).multiplyScalar(e.speed),n.left=a/e.speed,n.mesh.visible=!0)}},pv={double_kill:[`Double Kill!`,`Two down!`,`Double tap!`],triple_kill:[`Triple Kill!`,`Hat trick!`,`Three for one!`],quad_kill:[`Quad Kill!`,`Four!`,`Devastating!`],rampage:[`RAMPAGE!`,`Unstoppable!`,`Moon Ranger on fire!`],kill_5:[`5 kills! On fire!`,`Five and counting!`],kill_10:[`10 kills! Legendary!`,`Ten kills! Insane!`],match_start:[`Match starting — good luck!`,`Fox Games — fight!`,`Let's go Moon Rangers!`],match_win:[`Victory!`,`Alpha wins!`,`Bravo wins!`,`GG!`],match_lose:[`Defeat.`,`Better luck next time.`],points_earned:[`Fox Points earned!`,`Points incoming!`],ult_ready:[`Ultimate ready!`,`Ult charged!`,`Time to shine!`],headshot:[`Headshot!`,`One tap!`,`Sniper!`],kill:[`Eliminated!`,`Nice shot!`,`Target down!`],first_blood:[`First blood!`,`Drawing first blood!`],health_low:[`Danger — health critical!`,`Get to cover!`],objectives:[`Objective active!`,`Get to the point!`]},mv={double_kill:3e3,triple_kill:3e3,quad_kill:3e3,rampage:5e3,kill_5:1e4,kill_10:1e4,headshot:2500,kill:1500,ult_ready:5e3,health_low:8e3,_default:1e3},hv=.8,gv=!0,_v=[],vv=!1,yv={};function bv(e){let t=mv[e]??mv._default,n=yv[e]??0;return Date.now()-n>=t}function xv(e){return e[Math.floor(Math.random()*e.length)]}var Sv=!1;function Cv(e){let t=document.getElementById(`announcer-caption`);t||(t=document.createElement(`div`),t.id=`announcer-caption`,t.style.cssText=`position:fixed;bottom:14%;left:50%;transform:translateX(-50%);max-width:70vw;background:rgba(0,0,0,0.75);color:#fff;padding:6px 14px;border-radius:6px;font:600 15px sans-serif;z-index:970;pointer-events:none;transition:opacity 0.3s;text-align:center`,document.body.appendChild(t)),t.textContent=e,t.style.opacity=`1`,clearTimeout(t._t),t._t=setTimeout(()=>{t.style.opacity=`0`},2600)}function wv(e){if(Sv&&e&&Cv(e),!gv||!window.speechSynthesis||!e)return;let t=new SpeechSynthesisUtterance(e);t.volume=hv,t.rate=1.08,t.pitch=.9;let n=window.speechSynthesis.getVoices().find(e=>/male|guy|daniel|alex|tom/i.test(e.name));n&&(t.voice=n),t.onend=()=>{vv=!1,Tv()},t.onerror=()=>{vv=!1,Tv()},vv=!0,window.speechSynthesis.speak(t)}function Tv(){_v.length===0||vv||wv(_v.shift().text)}var Ev={setVolume(e){hv=Math.max(0,Math.min(1,e))},setEnabled(e){gv=!!e},setSubtitles(e){Sv=!!e},speak(e,t=0){gv&&e&&(t>=2?(window.speechSynthesis?.cancel(),_v=_v.filter(e=>e.priority>=t),vv=!1,wv(e)):(_v.some(t=>t.text===e)||_v.push({text:e,priority:t}),vv||Tv()))},call(e,t=0){if(!gv||!bv(e))return;let n=pv[e];if(!n)return;yv[e]=Date.now();let r=lt(`announcer`,e);if(r){let e=new Audio(r);e.volume=hv,e.play().catch(()=>{})}else this.speak(xv(n),t)},cancel(){window.speechSynthesis?.cancel(),_v=[],vv=!1},FOX_LINES:pv},Dv={rifleman:`titan`,sniper:`luna`,cqb:`apollo`,tank:`eclipse`,healer:`meteor`},Ov=.85,kv=!0,Av={},jv={spawn:0,ability:500,ult:500,kill:2e3,death:0,win:0},Mv={setVolume(e){Ov=Math.max(0,Math.min(1,e))},setEnabled(e){kv=!!e},call(e,t){if(!kv)return;let n=Dv[e]??e,r=`${n}_${t}`,i=jv[t]??1e3;if(i>0&&Date.now()-(Av[r]??0)<i)return;Av[r]=Date.now();let a=lt(`heroes`,`${n}_${t}`);if(!a)return;let o=new Audio(a);o.volume=Ov,o.play().catch(()=>{})}},Nv=20,Pv=250,Fv=null,Iv=[],Lv=!1,Rv={init(e){if(!e||!window.MediaRecorder)return!1;try{let t=e.captureStream(30),n=MediaRecorder.isTypeSupported(`video/webm;codecs=vp9`)?`video/webm;codecs=vp9`:MediaRecorder.isTypeSupported(`video/webm`)?`video/webm`:null;return n?(Fv=new MediaRecorder(t,{mimeType:n,videoBitsPerSecond:25e5}),Fv.ondataavailable=e=>{e.data&&e.data.size>0&&(Iv.push({blob:e.data,ts:Date.now()}),zv())},Fv.start(Pv),Lv=!0,console.log(`[ClipSystem] Recording started`),!0):!1}catch(e){return console.warn(`[ClipSystem] Could not start recording:`,e.message),!1}},get isActive(){return Lv},async saveClip(){if(!Lv||Iv.length===0)return null;let e=Iv.map(e=>e.blob);return new Blob(e,{type:Fv?.mimeType??`video/webm`})},async downloadClip(e=`moon-rangers-clip-${Date.now()}.webm`){let t=await this.saveClip();if(!t){console.warn(`[ClipSystem] No clip data`);return}let n=URL.createObjectURL(t),r=document.createElement(`a`);return r.href=n,r.download=e,r.click(),setTimeout(()=>URL.revokeObjectURL(n),1e4),t},stop(){if(Fv&&Lv)try{Fv.stop()}catch{}Lv=!1}};function zv(){let e=Date.now()-Nv*1e3;for(;Iv.length>1&&Iv[0].ts<e;)Iv.shift()}var Bv=null,Vv=null,Hv=null,Uv=null,Wv=0,Gv={init(e){Rv.init(e),Kv()},notifyMoment(e=`Epic moment!`){Rv.isActive&&Vv&&(Vv.textContent=`💾 Save Clip · ${e}`,Vv.classList.add(`visible`),clearTimeout(Vv._hideTimer),Vv._hideTimer=setTimeout(()=>Vv.classList.remove(`visible`),6e3))},async save(e){Rv.isActive&&(Uv=await Rv.saveClip(),Uv&&(Wv++,Rv.downloadClip(`moon-rangers-clip-${Wv}.webm`),Hv&&Hv.classList.add(`visible`)))}};function Kv(){Bv=document.createElement(`div`),Bv.id=`clip-hud`,Bv.innerHTML=`
    <button id="clip-save-btn" class="clip-btn" style="display:none">💾 Save Clip</button>
    <button id="clip-share-btn" class="clip-btn" style="display:none">🐦 Share on X</button>
  `,document.body.appendChild(Bv);let e=document.createElement(`style`);e.textContent=`
    #clip-hud { position:fixed; top:60px; right:16px; z-index:900; display:flex; flex-direction:column; gap:8px; pointer-events:none; }
    .clip-btn  { pointer-events:none; padding:6px 14px; border-radius:8px; border:none; cursor:pointer;
                 background:rgba(0,0,0,0.75); color:#fff; font:bold 13px/1.4 sans-serif;
                 opacity:0; transition:opacity 0.3s; }
    .clip-btn.visible { opacity:1; pointer-events:auto; }
  `,document.head.appendChild(e),Vv=document.getElementById(`clip-save-btn`),Hv=document.getElementById(`clip-share-btn`),Vv&&(Vv.style.display=`block`,Vv.addEventListener(`click`,()=>Gv.save())),Hv&&(Hv.style.display=`block`,Hv.addEventListener(`click`,qv))}function qv(){window.open(`https://twitter.com/intent/tweet?text=Just%20got%20an%20insane%20clip%20in%20Moon%20Rangers%20FPS!%20%F0%9F%8C%99%F0%9F%8E%AE%20%23MoonRangers%20%23FoxGames&url=https%3A%2F%2Fsolquicks.com%2Fgames%2Fmoon-rangers%2F`,`_blank`,`noopener,noreferrer`),Hv&&Hv.classList.remove(`visible`)}var Jv=1.62,Yv=6,Xv=5,Zv=[],Qv={torso:new P(.5,.65,.3),legs:new P(.45,.55,.28),head:new P(.32,.32,.32)};function $v(e,t,n,r=4491468){let i=new j({color:r}),a=new z(Qv.torso,i.clone()),o=new z(Qv.legs,i.clone()),s=new z(Qv.head,i.clone());a.position.copy(t).add(new R(0,.65,0)),o.position.copy(t).add(new R(0,.1,0)),s.position.copy(t).add(new R(0,1.2,0));let c=()=>new R((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4),l=[{mesh:a,vel:n.clone().add(new R((Math.random()-.5)*.8,0,(Math.random()-.5)*.8)),angVel:c()},{mesh:o,vel:n.clone().add(new R((Math.random()-.5)*1.2,n.y*.4,(Math.random()-.5)*1.2)),angVel:c()},{mesh:s,vel:n.clone().add(new R((Math.random()-.5)*.6,n.y*1.5,(Math.random()-.5)*.6)),angVel:c()}];return l.forEach(({mesh:t})=>e.add(t)),{parts:l,age:0,maxAge:Yv,update(e){for(let t of l){t.vel.y-=Jv*e,t.mesh.position.addScaledVector(t.vel,e),t.mesh.rotation.x+=t.angVel.x*e,t.mesh.rotation.y+=t.angVel.y*e,t.mesh.rotation.z+=t.angVel.z*e,t.mesh.position.y<.1&&(t.mesh.position.y=.1,t.vel.y=Math.abs(t.vel.y)*.18,t.vel.x*=.8,t.vel.z*=.8,t.angVel.multiplyScalar(.6));let n=this.maxAge-this.age;n<1&&t.mesh.material.opacity===void 0&&(t.mesh.material.transparent=!0),n<1&&(t.mesh.material.opacity=Math.max(0,n))}},remove(e){for(let t of l)e.remove(t.mesh)}}}var ey={spawn(e,t,n,r){for(;Zv.length>=Xv;)Zv.shift().remove(e);let i=$v(e,t,n,r);Zv.push(i)},get meshes(){return Zv.flatMap(e=>e.parts.map(e=>e.mesh))},update(e,t){for(let n=Zv.length-1;n>=0;n--){let r=Zv[n];r.age+=e,r.update(e),r.age>=r.maxAge&&(r.remove(t),Zv.splice(n,1))}}},ty=`mr_lobby`,ny=3e3,ry=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,`0`)).join(``),iy=()=>{try{return JSON.parse(sessionStorage.getItem(ty))}catch{return null}},ay=class{constructor(){this.room=null,this.view=null,this.myId=null,this.onChange=null,this.onMatch=null,this.onRemoved=null,this._me=iy()}get saved(){return this._me?.code?this._me:null}get code(){return this.room?.roomId??null}get me(){return this.view?.members.find(e=>e.id===this.myId)??null}get isHost(){return!!this.view&&this.view.host===this.myId}get link(){return`${location.origin}${location.pathname}#game=${this.code}`}static codeFromUrl(){return location.hash.match(/[#&]game=([A-Z0-9]{6})/i)?.[1].toUpperCase()??null}async enter(e,{name:t,role:n,gun:r}){let i=this._me?.key??ry(),a={key:i,name:t,role:n};try{let t=new yh.Client(``);this._bind(e?await t.joinById(e,a):await t.create(`lobby`,a))}catch(t){let n=t?.message??``;return/not found/i.test(n)?`There is no game with the code ${e}. It may have ended.`:/lobb|update|too many/i.test(n)?n:`Could not reach the game server. Try again in a moment.`}return this._me={key:i},this.save({code:this.code,name:t,role:n,gun:r}),history.replaceState(null,``,`#game=${this.code}`),null}save(e){if(this._me){Object.assign(this._me,e);try{sessionStorage.setItem(ty,JSON.stringify(this._me))}catch{}}}send(e,t={}){this.room?.send(e,t)}update({name:e,role:t,gun:n}){this.room&&((e!==this._me.name||t!==this._me.role)&&this.send(`me`,{name:e,role:t}),this.save({name:e,role:t,gun:n}))}leave(){clearTimeout(this._retry);let e=this.room;this._forget(),e?.leave()}_forget(){this.room=this.view=this.myId=null,this._me={key:this._me?.key},sessionStorage.removeItem(ty),history.replaceState(null,``,location.pathname+location.search),this.onChange?.()}_bind(e){this.room=e,e.onMessage(`welcome`,e=>{this.myId=e.id}),e.onMessage(`lobby`,e=>{this.view=e,this.onChange?.()}),e.onMessage(`match`,e=>this.onMatch?.(e)),e.onMessage(`removed`,()=>{this._forget(),this.onRemoved?.(`The host removed you from the lobby.`)}),e.onLeave(t=>{this.room===e&&(t===4002?(this._forget(),this.onRemoved?.(`This lobby is open in another tab.`)):this._reconnect())})}_reconnect(){clearTimeout(this._retry),this._retry=setTimeout(async()=>{let{code:e,name:t,role:n}=this._me??{};if(e)try{this._bind(await new yh.Client(``).joinById(e,{key:this._me.key,name:t,role:n}))}catch(e){/not found|has locked/i.test(e?.message??``)?(this._forget(),this.onRemoved?.(`The lobby has closed.`)):this._reconnect()}},ny)}},oy=`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`,sy={space_station:`Space Station`,moon_city:`Moon City`},cy={game:[`Private game`,`One match with your friends`],team:[`Team knockout`,`Lose once and your team is out`],solo:[`Solo knockout`,`Top 4 of every match go through`]},ly=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),uy=(e,t,{val:n=``,cls:r=``,on:i=null,off:a=!1}={})=>`<button type="button" class="lb-btn ${r}${i?` on`:``}" data-act="${e}" data-val="${ly(n)}"${i===null?``:` aria-pressed="${i}"`}${a?` disabled`:``}>${t}</button>`,dy=class{constructor(e,t){this.lobby=e,this.about=t,this.player=t.player,this.onView=null,this._code=``,this._note=``,this._busy=!1;let n=this.root=document.createElement(`div`);n.id=`lobby-panel`,n.hidden=!0,n.setAttribute(`role`,`dialog`),n.setAttribute(`aria-modal`,`true`),n.setAttribute(`aria-label`,`Private games`),n.innerHTML=`<div class="lb-scroll"></div><div class="lb-foot"></div>`,[this._body,this._foot]=n.children,document.body.append(n),n.addEventListener(`click`,e=>{e.stopPropagation();let t=e.target.closest(`[data-act]`);t&&!t.disabled&&this._press(t.dataset.act,t.dataset.val)});for(let e of[`mousedown`,`keydown`,`keyup`])n.addEventListener(e,e=>e.stopPropagation());n.addEventListener(`keydown`,e=>{e.key===`Escape`&&this.close(),e.key===`Enter`&&e.target.id===`lb-code`&&this._press(`join`)}),n.addEventListener(`input`,e=>{if(e.target.id!==`lb-code`)return;let t=e.target.value,n=t.match(/game=([a-z0-9]{6})/i)?.[1];this._setCode((n??t).toUpperCase().replace(/[^A-Z0-9]/g,``).slice(0,6))}),e.onChange=()=>{this._note=``,this.onView?.(),this._render()},e.onRemoved=e=>{this._note=e,this.open()}}async start(){let e=this.lobby.saved,t=ay.codeFromUrl();e&&(!t||t===e.code)?(this.open(),await this._enter(e.code,`Going back to your lobby…`)):t&&(this._code=t,this._note=`You are invited to game ${t}.`,this.open())}open(){this.root.hidden=!1,this._render()}close(){this.root.hidden=!0}async _press(e,t){let{lobby:n}=this;switch(e){case`create`:await this._enter(null,`Opening your lobby…`)&&t!==`game`&&n.send(`settings`,{type:t});return;case`join`:return this._code.length<6?this._say(`The code has 6 letters and numbers.`):this._enter(this._code,`Joining ${this._code}…`);case`key`:return this._setCode((this._code+t).slice(0,6));case`erase`:return this._setCode(this._code.slice(0,-1));case`close`:return this.close();case`leave`:return n.leave(),this._say(`You left the lobby.`);case`copy`:return this._copy();case`type`:return n.send(`settings`,{type:t});case`mode`:case`difficulty`:return n.send(`settings`,{[e]:t});case`map`:return n.send(`settings`,{map:t});case`size`:return n.send(`settings`,{size:Number(t)});case`short`:case`bots`:return n.send(`settings`,{[e]:t===`yes`});case`team`:return n.send(`team`,{team:Number(t)});case`kick`:return n.send(`kick`,{id:t});case`lock`:return n.send(`lock`,{on:t===`yes`});default:return n.send(e)}}async _enter(e,t){if(this._busy)return!1;this._busy=!0,this._say(t);let n=this.lobby.saved,r=this.player(),i=await this.lobby.enter(e,n?.code===e?{...r,name:n.name??r.name,role:n.role??r.role}:r);return this._busy=!1,i&&(n&&this.lobby.leave(),this._code=``,this._say(i)),!i}async _copy(){try{await navigator.clipboard.writeText(this.lobby.link),this._say(`Invite link copied. Send it to your friends.`)}catch{this._say(`Send your friends this code: ${this.lobby.code}`)}}_say(e){this._note=e,this._render()}_setCode(e){this._code=e;let t=this.root.querySelector(`#lb-code`);t&&t.value!==e&&(t.value=e)}_render(){if(this.root.hidden)return;let e=this.lobby.view,t=document.activeElement,n=this.root.contains(t)&&t.dataset.act?`[data-act="${t.dataset.act}"][data-val="${t.dataset.val}"]`:null;!e&&this._body.querySelector(`#lb-code`)&&this._drawn===`home`?this._body.querySelector(`.lb-note`).textContent=this._note:(this._drawn=e?`lobby`:`home`,this._body.innerHTML=e?this._lobby(e):this._home(),this._foot.innerHTML=e?this._actions(e):``,this._foot.hidden=!e,n&&this.root.querySelector(n)?.focus({preventScroll:!0}))}_home(){return`
      <header class="lb-head"><h2>Private games</h2>${uy(`close`,`Back to menu`,{cls:`quiet`})}</header>
      <p class="lb-note" role="status">${ly(this._note)}</p>
      <div class="lb-home">
        <section>
          <h3>Start a new one</h3>
          <div class="lb-choices">${Object.entries(cy).map(([e,[t,n]])=>`<button type="button" class="lb-choice" data-act="create" data-val="${e}"${e===`game`?` data-first`:``}><b>${t}</b><span>${n}</span></button>`).join(``)}</div>
          <p class="lb-hint">You get a code to share. Bots fill the empty places.</p>
        </section>
        <section>
          <h3>Join with a code</h3>
          <div class="lb-join"><input id="lb-code" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" aria-label="Game code" value="${ly(this._code)}">${uy(`join`,`Join`,{cls:`main`})}</div>
          <div class="lb-keys">${[...oy].map(e=>uy(`key`,e,{val:e})).join(``)}${uy(`erase`,`Erase`)}</div>
        </section>
      </div>`}_lobby(e){let{settings:t}=e,n=e.phase===`setup`;return`
      <header class="lb-head">
        <div class="lb-code"><small>Game code</small><strong>${ly(e.code)}</strong></div>
        ${uy(`copy`,`Copy invite link`)}
        <span class="lb-gap"></span>
        ${uy(`close`,`Change class or gun`,{cls:`quiet`})}
        ${uy(`leave`,`Leave lobby`,{cls:`quiet`})}
      </header>
      <p class="lb-note" role="status">${ly(this._note)||this._status(e)}</p>
      ${e.bracket?this._bracket(e):`<div class="lb-setup">${t.type===`solo`||t.mode===`ffa`?this._people(e):this._teams(e)}${this._settings(e,n)}</div>`}`}_status(e){let t=this.lobby.me,n=e.settings;if(e.bracket){let n=e.bracket.champion;return n?n.id===t?.entrant?`You won the tournament!`:`${ly(n.name)} won the tournament.`:e.phase===`break`?`Next round in ${e.nextIn} seconds.${t?.out?` You are out, but you can watch the bracket.`:` Get ready.`}`:t?.seated?`Your match is on.`:t?.out?`You are out of this one. The bracket updates as the others play.`:`You are through. Waiting for the other matches.`}return e.phase===`playing`?t?.seated?`Your match is on.`:`A match is on.`:e.last?`${e.last.winner?`${ly(e.last.winner)} won the last match`:`The last match was a draw`}${e.last.score.length?`: ${e.last.score.map(e=>`${ly(e.name)} ${e.points}`).join(`, `)}`:``}.`:e.locked?`The lobby is locked: nobody new can join, even with the code.`:n.type===`game`?`Share the code, pick sides, then start.`:`Share the code. Everyone here when it starts is in the tournament.`}_person(e,t){let n=e.id===this.lobby.myId;return`<li class="lb-man${n?` me`:``}${e.away?` away`:``}"><b>${ly(e.name)}</b><span>${e.away?`Away`:ly(this.about.className(e.role))}${e.id===t.host?` · Host`:``}</span>${this.lobby.isHost&&!n&&t.phase===`setup`?uy(`kick`,`Remove`,{val:e.id,cls:`tiny`}):``}</li>`}_teams(e){let t=this.lobby.me,n=e.phase===`setup`,r=e.settings.type!==`game`||e.settings.bots,i=e.members.filter(e=>e.team<0);return`<section class="lb-teams n${e.teamNames.length}">${e.teamNames.map((i,a)=>{let o=e.members.filter(e=>e.team===a),s=5-o.length;return`<div class="lb-team t${e.teamNames.length===2?a:``}"><h3>${ly(i)}<small>${o.length}/5</small></h3><ul>${o.map(t=>this._person(t,e)).join(``)}${s&&r?`<li class="lb-man bot">${s} ${s>1?`bots`:`bot`}</li>`:``}</ul>${t?.team!==a&&n&&s?uy(`team`,`Join team`,{val:a}):``}</div>`}).join(``)}${i.length?`<div class="lb-team"><h3>Watching</h3><ul>${i.map(t=>this._person(t,e)).join(``)}</ul></div>`:``}</section>`}_people(e){let t=e.settings,n=t.type===`solo`?t.size:8,r=Math.max(0,n-e.members.length);return`<section class="lb-teams n1"><div class="lb-team"><h3>Players<small>${Math.min(n,e.members.length)}/${n}</small></h3><ul class="wide">${e.members.map(t=>this._person(t,e)).join(``)}${r&&(t.type===`solo`||t.bots)?`<li class="lb-man bot">${r} ${r>1?`bots`:`bot`}</li>`:``}</ul></div></section>`}_settings(e,t){let n=e.settings,r=this.lobby.isHost&&t,i=la(n.mode,n.short),a=(e,t,n,i)=>{let a=n.find(([e])=>String(e)===String(i));return`<div class="lb-row"><h3>${e}</h3><div>${r?n.map(([e,n])=>uy(t,n,{val:e,on:String(e)===String(i)})).join(``):`<b>${a?.[1]??``}</b>`}</div></div>`},o=Object.entries(ca).map(([e,t])=>[e,t.name]);return`<section class="lb-settings">
      ${a(`New players`,`lock`,[[`no`,`Can join`],[`yes`,`Locked out`]],e.locked?`yes`:`no`)}
      ${a(`Kind`,`type`,Object.entries(cy).map(([e,[t]])=>[e,t]),n.type)}
      ${n.type===`team`?a(`Teams`,`size`,[[4,`4 teams`],[8,`8 teams`]],n.size):n.type===`solo`?a(`Players`,`size`,[[8,`8`],[16,`16`],[32,`32`]],n.size):``}
      ${n.type===`solo`?``:a(`Mode`,`mode`,n.type===`team`?o.filter(([e])=>e===`tdm`||e===`domination`):o,n.mode)}
      ${a(`Map`,`map`,Object.entries(sy),n.map)}
      ${a(`Length`,`short`,[[`no`,`Full`],[`yes`,`Short`]],n.short?`yes`:`no`)}
      ${n.type===`game`?a(`Bots`,`bots`,[[`yes`,`Fill empty places`],[`no`,`No bots`]],n.bots?`yes`:`no`):``}
      ${n.type!==`game`||n.bots?a(`Bot level`,`difficulty`,Object.entries(sc).map(([e,t])=>[e,t.name]),n.difficulty):``}
      <p class="lb-hint">${ly(i.goalText)}, ${i.secs/60} minutes.</p>
    </section>`}_bracket(e){let t=e.settings.type===`solo`,n=this.lobby.me?.entrant;return`<section class="lb-bracket${t?` solo`:``}">${e.bracket.rounds.map(e=>`<div class="lb-round"><h3>${e.name}</h3>${e.matches.map(e=>`<div class="lb-match ${e.state}">${(e.state===`live`?[...e.sides].sort((e,n)=>t?(n.score??0)-(e.score??0):0):e.sides).map(t=>`<div class="lb-side${t.through?` through`:``}${e.state===`done`&&!t.through?` lost`:``}${t.id===n?` me`:``}"><span>${ly(t.name)}${t.human?``:` <i>bot</i>`}</span><b>${t.score??``}</b></div>`).join(``)}${e.state===`live`?`<small>Playing now</small>`:``}</div>`).join(``)}</div>`).join(``)}
      ${e.bracket.champion?`<div class="lb-round"><h3>Champion</h3><div class="lb-champ">${ly(e.bracket.champion.name)}</div></div>`:``}</section>`}_actions(e){let t=this.lobby.isHost,n=this.lobby.me,r=e=>e.replace(`<button`,`<button data-first`),i=ly(e.members.find(t=>t.id===e.host)?.name??`the host`),a=e=>`<span class="lb-wait">${e}</span>`,o=e.phase===`setup`?t?r(uy(`start`,e.settings.type===`game`?`Start match`:`Start tournament`,{cls:`main`})):a(`Waiting for ${i} to start`):e.phase===`break`?t?r(uy(`next`,`Start next round now`,{cls:`main`})):a(`Next round starts by itself`):e.phase===`done`?t?r(uy(`again`,`New tournament`,{cls:`main`})):a(`Waiting for ${i}`):n?.seated?r(uy(`rejoin`,`Go to your match`,{cls:`main`})):e.canDropIn?r(uy(`rejoin`,`Take a bot’s place`,{cls:`main`})):a(`Match in progress`);return`<span class="lb-kit">Playing as ${ly(this.about.describe())}</span>${o}`}},fy=[3373055,16724770],py=14540253,my=10,hy=[`Ace`,`Comet`,`Dash`,`Echo`,`Flint`,`Gale`,`Halo`],gy=[`Rex`,`Ash`,`Fang`,`Grit`,`Kira`,`Nova`,`Onyx`],_y=[`Ace`,`Dusk`,`Fang`,`Rex`,`Zap`,`Kira`,`Nova`,`Grit`,`Comet`,`Onyx`,`Halo`,`Flint`],vy=class{constructor({mode:e,scene:t,map:n,player:r,dummies:i,name:a,role:o,ui:s,short:c=!1}){this.mode=ca[e]?e:`tdm`,this.def=la(this.mode,c),this.scene=t,this.map=n,this.player=r,this.dummies=i,this.ui=s,this.phase=`playing`,this.timeLeft=this.def.secs,this.score=[0,0],this._resetTimer=0,this._domTick=0,this.me={name:a,role:o,team:0,kills:0,deaths:0,isBot:!1,isMe:!0,get alive(){return!r.dead}};let l=this.mode===`ffa`,u=0,d=0;this.stats=new Map,i.forEach((e,t)=>{e.botName=l?_y[t%_y.length]:e.team===0?hy[u++%7]:gy[d++%7],this.stats.set(e,{name:e.botName,role:e.role,team:e.team,kills:0,deaths:0,isBot:!0,get alive(){return e.alive}})}),this._objects=[],this.mode===`domination`&&this._buildPoints(),this.mode===`payload`&&this._buildPayload(),this._buildHud(),this._pushScore()}recordKill(e,t){if(this.phase!==`playing`)return;let n=e===`player`?this.me:this.stats.get(e),r=t===`player`?this.me:this.stats.get(t);r&&r.deaths++,n&&n!==r&&(n.kills++,this.ui.onKill?.(e,t),this.ui.onKillFeed?.(n.name,r?.name??`?`,this.mode===`ffa`?+!n.isMe:n.team),this.mode===`tdm`?(this.score[n.team]++,this.score[n.team]>=this.def.goal&&this._end()):this.mode===`ffa`&&n.kills>=this.def.goal&&this._end(),this._pushScore())}update(e){if(this.phase===`over`){this._resetTimer-=e,this._resetTimer<=0&&this._reset();return}let t=performance.now(),n=this._lastNow?Math.min(1,(t-this._lastNow)/1e3):e;this._lastNow=t,this.timeLeft=Math.max(0,this.timeLeft-n),this.mode===`domination`&&this._updatePoints(e),this.mode===`payload`&&this._updatePayload(e);for(let t of this._objects)t.userData.spin&&(t.rotation.y+=e*t.userData.spin);this.timeLeft<=0&&this.phase===`playing`&&this._end()}objectiveFor(e){if(this.phase!==`playing`)return null;if(this.mode===`domination`){let t=e.team,n=this.points,r=n[this.dummies.indexOf(e)%n.length],i=n.filter(e=>e.owner!==t),a=r;return i.length&&r.owner===t&&(a=i.reduce((t,n)=>Math.hypot(n.x-e._posX,n.z-e._posZ)<Math.hypot(t.x-e._posX,t.z-e._posZ)?n:t)),{x:a.x,z:a.z,r:2.5}}if(this.mode===`payload`){let t=this.cart.position;if(e.team===0)return{x:t.x,z:t.z,r:2.5};let n=this.route.at(Math.min(100,this.pct+8));return{x:n[0],z:n[1],r:3}}return null}getPlayers(){return[this.me,...this.stats.values()].map(e=>({name:e.isMe?`${e.name} (you)`:e.name,role:e.role,kills:e.kills,deaths:e.deaths,isBot:e.isBot,alive:e.alive,team:this.mode===`ffa`?0:e.team}))}get scoreboardTitle(){return`${this.def.name} · ${this.def.goalText}`}get myKills(){return this.me.kills}dispose(){for(let e of this._objects)this.scene.remove(e);this._objects=[],this._hud?.remove()}_ffaLeader(){return[this.me,...this.stats.values()].reduce((e,t)=>t.kills>e.kills?t:e)}_labels(){switch(this.mode){case`ffa`:{let e=this._ffaLeader();return[`YOU   ${this.me.kills}`,e.kills===0?`0   TOP`:`${e.kills}   ${e.isMe?`YOU LEAD`:e.name.toUpperCase()}`]}case`payload`:return[`ALPHA   ${Math.floor(this.pct)}%`,`DEFEND   BRAVO`];default:return[`ALPHA   ${this.score[0]}`,`${this.score[1]}   BRAVO`]}}_pushScore(){this.lastScore=this.mode===`ffa`?[this.me.kills,this._ffaLeader().kills]:this.mode===`payload`?[Math.floor(this.pct),0]:[...this.score],this.ui.onScore?.(this._labels(),this.mode===`ffa`?[this.me.kills,this._ffaLeader().kills]:this.mode===`payload`?[Math.floor(this.pct),0]:[...this.score]),this._updateHud()}_end(){this.phase=`over`,this._resetTimer=my;let e,t,n;if(this.mode===`ffa`){let r=this._ffaLeader(),i=[this.me,...this.stats.values()].filter(e=>e.kills===r.kills).length>1;e=i?`draw`:r.isMe?`A`:`B`,t=i?`Draw`:r.isMe?`You win!`:`${r.name} wins`,n=r.isMe?`${this.me.kills} kills · next best ${this._secondBest()}`:`You ${this.me.kills} · ${r.name} ${r.kills}`}else if(this.mode===`payload`)e=this.pct>=100?`A`:`B`,t=e===`A`?`Alpha Victory`:`Bravo Victory`,n=e===`A`?`Payload delivered`:`Payload stopped at ${Math.floor(this.pct)}%`;else{let[r,i]=this.score;e=r>i?`A`:i>r?`B`:`draw`,t=e===`A`?`Alpha Victory`:e===`B`?`Bravo Victory`:`Draw`,n=`${r} – ${i}`}this.ui.onOver?.({winner:e,title:t,scoreText:n,won:e===`A`,kills:this.me.kills})}resultShown(){this.phase===`over`&&(this._resetTimer=my)}_secondBest(){return Math.max(0,...[...this.stats.values()].map(e=>e.kills))}_reset(){this.phase=`playing`,this.timeLeft=this.def.secs,this.score=[0,0],this._domTick=0,this.me.kills=this.me.deaths=0;for(let e of this.stats.values())e.kills=e.deaths=0;if(this.points)for(let e of this.points)e.owner=-1,e.progress=0,this._paintPoint(e);this.cart&&(this.pct=0,this.checkpoint=0,this.idle=0,this._placeCart()),this.ui.onReset?.(),this._pushScore()}_fighters(){let e=[];this.player.dead||e.push({team:0,x:this.player.root.position.x,z:this.player.root.position.z});for(let t of this.dummies)t.alive&&e.push({team:t.team,x:t._posX,z:t._posZ});return e}_buildPoints(){let e=da[this.map.id]??da.space_station;this.points=e.map(([e,t,n])=>{let r=new T;r.position.set(e,0,t);let i=new L({color:py,transparent:!0,opacity:.85,side:2,depthWrite:!1}),a=new z(new Mt(pa-.25,pa,48),i);a.rotation.x=-Math.PI/2,a.position.y=.06;let o=new L({color:py,transparent:!0,opacity:.12,side:2,depthWrite:!1}),s=new z(new Ot(pa-.25,48),o);s.rotation.x=-Math.PI/2,s.position.y=.05;let c=new L({color:py,transparent:!0,opacity:.18,depthWrite:!1}),l=new z(new p(.35,.35,9,12,1,!0),c);l.position.y=4.5;let u=yy(n);return u.position.y=3.2,r.add(a,s,l,u),this.scene.add(r),this._objects.push(r),{x:e,z:t,label:n,owner:-1,progress:0,ringMat:i,fillMat:o,beamMat:c}})}_paintPoint(e){let t=e.owner===-1?py:fy[e.owner];e.ringMat.color.setHex(t),e.beamMat.color.setHex(t);let n=e.progress>0?fy[0]:e.progress<0?fy[1]:py;e.fillMat.color.setHex(e.owner===-1?n:t),e.fillMat.opacity=.08+.22*Math.abs(e.progress)}_announcePoint(e){e.owner===-1?this.ui.announce?.(`Point ${e.label} neutral`,`#dddddd`):this.ui.announce?.(`${e.owner===0?`Alpha`:`Bravo`} captured ${e.label}`,e.owner===0?`#5a8cff`:`#ff5a4a`)}_updatePoints(e){ba(this.points,this._fighters(),e,e=>this._announcePoint(e));for(let e of this.points)this._paintPoint(e);if(this._domTick+=e,this._domTick>=2){this._domTick-=2;for(let e of this.points)e.owner!==-1&&this.score[e.owner]++;(this.score[0]>=this.def.goal||this.score[1]>=this.def.goal)&&this._end()}this._pushScore()}_buildPayload(){this.route=new xa(this.map.id);let e=this.route.points.map(([e,t])=>new R(e,.07,t)),t=new ut(new mt().setFromPoints(e),new bt({color:16755251,transparent:!0,opacity:.7})),n=new T;for(let e of[...va,100]){let[t,r]=this.route.at(e),i=new z(new Mt(.9,1.2,24),new L({color:e===100?16724770:16755251,side:2,transparent:!0,opacity:.8}));i.rotation.x=-Math.PI/2,i.position.set(t,.08,r),n.add(i)}let r=new T,i=new z(new P(1.6,.9,2.4),new At({color:2765640,metalness:.6,roughness:.4}));i.position.y=.75;let a=new z(new C(.45,16,12),new L({color:16755251}));a.position.y=1.5,a.userData.spin=1.5;let o=new z(new Mt(4.85,5,48),new L({color:16755251,side:2,transparent:!0,opacity:.35,depthWrite:!1}));o.rotation.x=-Math.PI/2,o.position.y=.06;let s=yy(`PAYLOAD`,`#ffaa33`);s.position.y=2.6,r.add(i,a,o,s),this.cart=r,this._cartRing=o.material,this.scene.add(t,n,r),this._objects.push(t,n,r),this.pct=0,this.checkpoint=0,this.idle=0,this._placeCart()}_placeCart(){let[e,t,n]=this.route.at(this.pct);this.cart.position.set(e,0,t),n!=null&&(this.cart.rotation.y=n)}_paintCart(){this._cartRing.color.setHex({push:fy[0],contested:16777215,rollback:fy[1]}[this.cartState]??16755251),this._placeCart()}_announceCheckpoint(){this.ui.announce?.(`Checkpoint reached · +60s`,`#ffaa33`)}_updatePayload(e){Sa(this,this.route,this._fighters(),e,()=>{this.timeLeft+=60,this._announceCheckpoint()}),this._paintCart(),this.pct>=100&&this._end(),this._pushScore()}_buildHud(){if(this.mode!==`domination`&&this.mode!==`payload`)return;let e=document.createElement(`div`);e.id=`objective-hud`,e.style.cssText=`position:absolute;top:58px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;font:600 12px/1 inherit;letter-spacing:2px;color:#fff;pointer-events:none;z-index:5;`,document.getElementById(`hud`)?.appendChild(e)??document.body.appendChild(e),this._hud=e,this.mode===`domination`?this._hudPts=this.points.map(t=>{let n=document.createElement(`div`);n.style.cssText=`width:30px;height:30px;border:2px solid #ddd;border-radius:4px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:rgba(0,0,0,0.35);`;let r=document.createElement(`div`);r.style.cssText=`position:absolute;left:0;bottom:0;width:100%;height:0;opacity:0.6;`;let i=document.createElement(`span`);return i.textContent=t.label,i.style.position=`relative`,n.append(r,i),e.appendChild(n),{box:n,fill:r}}):e.innerHTML=`<div style="width:260px;height:10px;border:1px solid rgba(255,255,255,0.5);border-radius:5px;overflow:hidden;background:rgba(0,0,0,0.35);position:relative"><div id="obj-pay-fill" style="height:100%;width:0;background:#3377ff"></div>`+va.map(e=>`<div style="position:absolute;top:0;bottom:0;left:${e}%;width:2px;background:#ffaa33"></div>`).join(``)+`</div><span id="obj-pay-state" style="min-width:110px;text-shadow:0 1px 3px #000,0 0 6px #000">PUSH</span>`}_updateHud(){if(this._hud){if(this.mode===`domination`)this.points.forEach((e,t)=>{let{box:n,fill:r}=this._hudPts[t],i=e.owner===-1?`#dddddd`:e.owner===0?`#3377ff`:`#ff3322`;n.style.borderColor=i,r.style.background=e.progress>=0?`#3377ff`:`#ff3322`,r.style.height=`${Math.abs(e.progress)*100}%`});else{let e=this._hud.querySelector(`#obj-pay-fill`),t=this._hud.querySelector(`#obj-pay-state`);e&&(e.style.width=`${this.pct}%`),t&&(t.textContent={push:`PUSHING`,contested:`CONTESTED`,rollback:`ROLLING BACK`,idle:`PUSH THE CART`}[this.cartState??`idle`])}}}};function yy(e,t=`#ffffff`){let n=document.createElement(`canvas`);n.width=256,n.height=128;let r=n.getContext(`2d`);r.font=`bold 84px sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.lineWidth=8,r.strokeStyle=`rgba(0,0,0,0.7)`,r.font=`bold ${e.length>2?44:84}px sans-serif`,r.strokeText(e,128,64),r.fillStyle=t,r.fillText(e,128,64);let i=new Ke(n),a=new O(new ue({map:i,transparent:!0,depthWrite:!1}));return a.scale.set(e.length>2?3.2:1.6,e.length>2?1.6:.8,1),a}var by=class extends vy{constructor({net:e,...t}){super({...t,dummies:[],mode:e.room.state.mode,short:e.room.state.short}),this.net=e,this.dummies=t.dummies,this.online=!0,this.phase=e.phase,this._pushScore()}recordKill(){}get myKills(){return this.net.getLocalPlayer()?.kills??0}update(e){let t=this.net.room?.state;if(t){this.phase=t.phase,t.phase===`waiting`&&!((this._waitText-=e)>0)&&(this._waitText=2.5,this.ui.announce?.(`Waiting for everyone to load`,`#9beaff`)),this.timeLeft=t.timeLeft,t.overtime&&!this._overtime&&(this._overtime=!0,this.ui.announce?.(`Overtime · next score wins`,`#ffcc44`)),this.points?.forEach((e,n)=>{let r=t.owners[n];e.progress=t.progress[n],r!==e.owner&&(e.owner=r,this._announcePoint(e)),this._paintPoint(e)}),this.cart&&(t.checkpoint>this.checkpoint&&this._announceCheckpoint(),this.pct=t.pct,this.checkpoint=t.checkpoint,this.cartState=t.cartState,this._paintCart());for(let t of this._objects)t.userData.spin&&(t.rotation.y+=e*t.userData.spin);this._pushScore()}}getPlayers(){let e=this.net.room?.sessionId;return this.net.getPlayers().map(t=>({name:t.id===e?`${t.name} (you)`:t.name,role:t.role,kills:t.kills,deaths:t.deaths,isBot:t.isBot,alive:t.alive,team:this.mode===`ffa`?0:t.team}))}get teamNames(){let e=this.net?.room?.state;return[e?.nameA||`Alpha`,e?.nameB||`Bravo`]}_ffaLeader(){let e=this.net.room.sessionId,t=this.net.getPlayers().reduce((e,t)=>t.kills>e.kills?t:e);return{name:t.name,kills:t.kills,isMe:t.id===e}}_labels(){if(this.mode===`ffa`)return this.me.kills=this.myKills,super._labels();if(this.mode===`payload`)return super._labels();let[e,t]=this.teamNames.map(e=>e.toUpperCase());return[`${e}   ${this.score[0]}`,`${this.score[1]}   ${t}`]}_pushScore(){let e=this.net?.room?.state;e&&(this.score=[e.teamAScore,e.teamBScore],super._pushScore())}},xy=document.createElement(`style`);xy.textContent=`.streamer-blur { filter: blur(6px); user-select: none; }`,document.head.append(xy);function Sy(e){for(let t of[`rs-wallet-status`,`rs-wallet-btn`])document.getElementById(t)?.classList.toggle(`streamer-blur`,!!e)}var Cy={pitch:0,yaw:0,roll:0},wy=0,Ty=0,Ey=0,Dy=1,Oy={x:0,y:0,z:0},ky={setReducedMotion(e){Dy=e?.25:1},kick(e,t=0,n=0){Cy.pitch+=e*Dy,Cy.yaw+=t*Dy,Cy.roll+=n*Dy},shake(e,t){e*Dy>=Ty/(Ey||1)*wy&&(wy=e*Dy,Ey=t,Ty=t)},update(e){let t=Math.exp(-e*16);Cy.pitch*=t,Cy.yaw*=t,Cy.roll*=t,Ty=Math.max(0,Ty-e)},apply(e){Oy.x=e.rotation.x,Oy.y=e.rotation.y,Oy.z=e.rotation.z;let t=Ty>0?Ty/Ey*wy:0;e.rotation.x+=Cy.pitch+(Math.random()-.5)*t,e.rotation.y+=Cy.yaw+(Math.random()-.5)*t,e.rotation.z+=Cy.roll+(Math.random()-.5)*t*.5},restore(e){e.rotation.set(Oy.x,Oy.y,Oy.z)}},Ay=`mr_gun_progress_v1`,jy={hit:5,kill:100,headshotKill:50,maxHitsPerShot:2};function My(e){let t=Math.max(0,Math.min(10,e)-1);return 400*t+50*t*(t-1)}var Ny=[`muzzle`,`barrel`,`grip`,`mag`],Py={muzzle:`Muzzle`,barrel:`Barrel`,grip:`Grip`,mag:`Magazine`},Fy=[{id:`steady_grip`,slot:`grip`,level:2,name:`Steady Grip`,desc:`Less recoil, slower aim-walk`,fx:{recoil:.85,adsMove:.95}},{id:`recoil_damper`,slot:`muzzle`,level:3,name:`Recoil Damper`,desc:`Less recoil, slightly slower aim`,fx:{recoil:.86,ads:1.06}},{id:`quick_mag`,slot:`mag`,level:4,name:`Quick Mag`,desc:`Faster reloads`,fx:{reload:.8}},{id:`short_barrel`,slot:`barrel`,level:5,name:`Short Barrel`,desc:`Faster aim, tighter hip, less range`,fx:{ads:.88,spread:.88,range:.85}},{id:`quick_grip`,slot:`grip`,level:6,name:`Quick Grip`,desc:`Faster aim and sprint-to-fire, more recoil`,fx:{ads:.86,sprint:.85,recoil:1.08}},{id:`long_barrel`,slot:`barrel`,level:7,name:`Long Barrel`,desc:`More range, slower aim`,fx:{range:1.25,ads:1.1,adsMove:.95}},{id:`long_brake`,slot:`muzzle`,level:8,name:`Long Brake`,desc:`More range, a little more recoil`,fx:{range:1.15,recoil:1.05}},{id:`drum_mag`,slot:`mag`,level:9,name:`Drum Mag`,desc:`50% more rounds, slower reloads`,fx:{mag:1.5,reload:1.15}}],Iy=new Map(Fy.map(e=>[e.id,e])),Ly=[{id:`recon`,kills:3,name:`Recon Sweep`,desc:`Reveals every enemy through walls for 4 s`},{id:`shield`,kills:4,name:`Overshield`,desc:`+50 shield`},{id:`orbital`,kills:5,name:`Orbital Strike`,desc:`Strike where you aim`},{id:`visor`,kills:7,name:`Seeker Visor`,desc:`See enemies through walls for 10 s`}],Ry=[`recon`,`orbital`,`visor`],zy=()=>({xp:{},equip:{},streaks:[...Ry]});function By(){try{let e=JSON.parse(localStorage.getItem(Ay)||`null`);if(e&&typeof e==`object`)return{xp:e.xp&&typeof e.xp==`object`?e.xp:{},equip:e.equip&&typeof e.equip==`object`?e.equip:{},streaks:Array.isArray(e.streaks)?e.streaks.filter(e=>Ly.some(t=>t.id===e)).slice(0,3):[...Ry]}}catch{}return zy()}var Vy=By(),Hy=()=>{try{localStorage.setItem(Ay,JSON.stringify(Vy))}catch{}},Uy={xp(e){return Math.max(0,Number(Vy.xp[e])||0)},level(e){let t=this.xp(e),n=1;for(;n<10&&t>=My(n+1);)n++;return n},addXP(e,t){if(!e||!(t>0))return{level:this.level(e),leveledUp:!1,unlocked:[]};let n=this.level(e);Vy.xp[e]=this.xp(e)+Math.round(t),Hy();let r=this.level(e),i=r>n?Fy.filter(e=>e.level>n&&e.level<=r):[];return{level:r,leveledUp:r>n,unlocked:i}},isUnlocked(e,t){let n=Iy.get(t);return!!n&&this.level(e)>=n.level},equipped(e){let t=Vy.equip[e]??{},n={};for(let r of Ny){let i=t[r];i&&Iy.get(i)?.slot===r&&this.isUnlocked(e,i)&&(n[r]=i)}return n},setEquipped(e,t,n){return!Ny.includes(t)||n&&(Iy.get(n)?.slot!==t||!this.isUnlocked(e,n))?!1:(Vy.equip[e]={...Vy.equip[e]??{},[t]:n||null},Hy(),!0)},modsFor(e){let t={recoil:1,range:1,ads:1,spread:1,sprint:1,reload:1,adsMove:1,mag:1};for(let n of Object.values(this.equipped(e)))for(let[e,r]of Object.entries(Iy.get(n)?.fx??{}))t[e]*=r;return t},streaks(){return Ly.filter(e=>Vy.streaks.includes(e.id)).sort((e,t)=>e.kills-t.kills)},setStreaks(e){let t=e.filter(e=>Ly.some(t=>t.id===e));return t.length!==3||new Set(t).size!==3?!1:(Vy.streaks=t,Hy(),!0)},_reload(){Vy=By()}},Wy=new Map([[Pu,`RangerRifle`],[Ku,`EclipseRifle`],[Ad,`MoonRifle`],[Dd,`StarGun`],[vd,`MeteorMinigun`],[Rd,`MoonPistol`],[wd,`MoonShotgun`],[Fd,`CraterMaker`],[xd,`MoonSniper`],[af,`SpaceKnife`],[Gd,`LifelineCarbine`],[Jd,`NebulaBeam`],[$d,`VoidCannon`]]),Gy=e=>(e&&Wy.get(e.constructor))??``,Ky=Math.PI/180,qy=1/0,Jy=new Map([[Pu,{key:`ranger_rifle`,name:`Ranger Rifle`,rpm:650,auto:!0,adsTime:.24,sprintToFire:.22,adsMove:.8,hip:3.2,ads:.2,moveSpread:2,airSpread:4,falloff:[[28,1],[48,.84],[qy,.72]],pen:.5,recoil:{up:.004,climb:.35,right:7e-4,drift:3e-5,wobble:.001},recover:.25,punch:.01,tacReload:1.7,emptyReload:2.3,chamber:!0}],[Ku,{key:`eclipse_rifle`,name:`Eclipse Rifle`,rpm:800,auto:!0,adsTime:.22,sprintToFire:.2,adsMove:.84,hip:2.9,ads:.3,moveSpread:1.7,airSpread:4,falloff:[[22,1],[38,.8],[qy,.65]],pen:.35,recoil:{up:.0031,climb:.3,right:-6e-4,drift:-2e-5,wobble:.0012},recover:.25,punch:.008,tacReload:1.8,emptyReload:2.2,chamber:!1}],[Ad,{key:`moon_rifle`,name:`Moon Rifle`,rpm:400,auto:!0,adsTime:.3,sprintToFire:.26,adsMove:.75,hip:3.8,ads:.1,moveSpread:2.4,airSpread:5,falloff:[[42,1],[70,.9],[qy,.8]],pen:.6,recoil:{up:.006,climb:.25,right:.0011,drift:4e-5,wobble:8e-4},recover:.3,punch:.016,tacReload:2,emptyReload:2.7,chamber:!0}],[Dd,{key:`star_gun`,name:`Star Gun`,rpm:900,auto:!0,adsTime:.17,sprintToFire:.14,adsMove:.9,hip:2.4,ads:.55,moveSpread:1.2,airSpread:3,falloff:[[15,1],[26,.85],[qy,.65]],pen:.35,recoil:{up:.0028,climb:.3,right:6e-4,drift:2e-5,wobble:.0016},recover:.2,punch:.007,tacReload:1.4,emptyReload:1.9,chamber:!0}],[vd,{key:`meteor_minigun`,name:`Meteor Minigun`,rpm:900,auto:!0,adsTime:.45,sprintToFire:.4,adsMove:.6,hip:4.2,ads:1,moveSpread:2.5,airSpread:6,falloff:[[30,1],[55,.85],[qy,.75]],pen:.8,recoil:{up:.0022,climb:.2,right:9e-4,drift:2e-5,wobble:.0012},recover:.3,punch:.006,tacReload:3,emptyReload:3.6,chamber:!1}],[Rd,{key:`moon_pistol`,name:`Moon Pistol`,rpm:0,auto:!1,adsTime:.14,sprintToFire:.1,adsMove:.95,hip:2,ads:.25,moveSpread:1,airSpread:3,falloff:[[20,1],[35,.85],[qy,.7]],pen:.25,recoil:{up:.016,climb:0,right:.002,drift:0,wobble:.003},recover:.85,punch:.02,tacReload:1.25,emptyReload:1.65,chamber:!0}],[wd,{key:`moon_shotgun`,name:`Moon Shotgun`,rpm:0,auto:!1,adsTime:.22,sprintToFire:.18,adsMove:.85,hip:.6,ads:.2,moveSpread:.6,airSpread:1.5,falloff:[[9,1],[16,.75],[24,.45],[qy,.2]],pen:0,recoil:{up:.035,climb:0,right:.004,drift:0,wobble:.004},recover:.9,punch:.045,tacReload:2.2,emptyReload:2.8,chamber:!1}],[Fd,{key:`crater_maker`,name:`Crater Maker`,rpm:0,auto:!1,adsTime:.34,sprintToFire:.3,adsMove:.7,hip:.8,ads:.3,moveSpread:.8,airSpread:2,falloff:[[10,1],[18,.7],[qy,.35]],pen:0,recoil:{up:.05,climb:0,right:.005,drift:0,wobble:.005},recover:.9,punch:.06,tacReload:2.9,emptyReload:3.5,chamber:!1}],[xd,{key:`moon_sniper`,name:`Moon Sniper`,rpm:0,auto:!1,adsTime:.38,sprintToFire:.32,adsMove:.55,hip:9,ads:0,moveSpread:4,airSpread:10,falloff:null,pen:1,recoil:{up:.06,climb:0,right:.006,drift:0,wobble:.006},recover:.85,punch:.07,tacReload:2.5,emptyReload:3.2,chamber:!0}],[Gd,{key:`lifeline_carbine`,name:`Lifeline Carbine`,rpm:900,auto:!0,adsTime:.22,sprintToFire:.2,adsMove:.85,hip:3,ads:.15,moveSpread:1.8,airSpread:4,falloff:[[30,1],[50,.85],[qy,.72]],pen:.45,recoil:{up:.0044,climb:.2,right:6e-4,drift:0,wobble:6e-4},recover:.75,punch:.009,tacReload:1.7,emptyReload:2.2,chamber:!0}],[Jd,{key:`nebula_beam`,name:`Nebula Beam`,rpm:900,auto:!0,adsTime:.26,sprintToFire:.22,adsMove:.8,hip:.8,ads:.1,moveSpread:.6,airSpread:2,falloff:[[22,1],[34,.8],[qy,.55]],pen:0,recoil:{up:0,climb:0,right:0,drift:0,wobble:0},recover:0,punch:.0012,tacReload:1.9,emptyReload:2.3,chamber:!1}],[$d,{key:`void_cannon`,name:`Void Cannon`,rpm:0,auto:!1,adsTime:.34,sprintToFire:.28,adsMove:.7,hip:.8,ads:.1,moveSpread:.8,airSpread:2,falloff:null,pen:0,recoil:{up:.042,climb:0,right:-.004,drift:0,wobble:.004},recover:.9,punch:.05,tacReload:2.5,emptyReload:3,chamber:!1}]]);function Yy(e){return e?Jy.get(e.constructor)??null:null}function Xy(e,t){let n=e.up*(1+e.climb*Math.min(t,8)/8),r=e.right+e.drift*t+e.wobble*Math.sin(t*1.9+.6)*(t>2?1:.3);return[t===0?n*.6:n,r]}var Zy=.65,Qy=new Lt;Qy.layers.enable(1),Qy.far=400;var $y=new Ct(0,0),eb=new Ve,tb=new R,nb=new R,rb=new kt,ib=class{constructor(e){this.camera=e,this.weapon=null,this.profile=null,this.mods=Uy.modsFor(``),this.adsProgress=0,this.spreadDeg=0,this._shot=0,this._sinceShot=99,this._climb=0,this._recovering=0,this._sinceSprint=99}attach(e){if(this.weapon=e,this.profile=Yy(e),this._shot=0,this._climb=0,this._recovering=0,this.adsProgress=0,this.mods=Uy.modsFor(this.profile?Gy(e):``),!e||!this.profile||e._gfPatched)return;e._gfPatched=!0,this.mods.mag!==1&&e.magSize>1&&(e.magSize=Math.ceil(e.magSize*this.mods.mag),e.ammo=e.magSize);let t=this,n=e._startReload.bind(e);e._startReload=()=>{let r=e.reloading;if(n(),!e.reloading||r)return;let i=t.profile;e._gfTactical=e.ammo>0;let a=(e._gfTactical?i.tacReload:i.emptyReload)*t.mods.reload;e._reloadTimer=a,e._gfReloadTotal=a,t.onReloadStart?.(e._gfTactical)};let r=e.update.bind(e);e.update=n=>{let i=e.reloading;r(n),i&&!e.reloading&&e._gfTactical&&t.profile?.chamber&&e.ammo===e.magSize&&(e.ammo=e.magSize+1)};let i=e;Object.defineProperty(e,"reloadProgress",{configurable:!0,get(){return i.reloading?1-i._reloadTimer/(i._gfReloadTotal||1):0}})}canFire(){let e=this.profile;return!e||this._sinceSprint>=e.sprintToFire*this.mods.sprint*(this.tacticalSprintPenalty??1)}get moveMult(){let e=this.profile;return e?1+(Math.min(1,e.adsMove*this.mods.adsMove)-1)*this.adsProgress:1}update(e,t){let n=this.profile,r=this.weapon;this._sinceSprint=t.isSprinting?0:this._sinceSprint+e;let i=t.isADS&&!t.isSprinting&&!t.dead,a=(n?.adsTime??.2)*this.mods.ads;if(this.adsProgress=Math.max(0,Math.min(1,this.adsProgress+(i?e:-e*1.4)/a)),!n||!r){this.spreadDeg=0;return}let o=Math.hypot(t.velocity.x,t.velocity.z),s=Math.min(1,o/8),c=n.hip+n.moveSpread*s+(t.onGround?0:n.airSpread),l=c+(n.ads+n.moveSpread*s*.15+(t.onGround?0:n.airSpread*.5)-c)*this.adsProgress;t.isCrouching&&(l*=.8),this.spreadDeg=l*this.mods.spread,this._sinceShot+=e;let u=n.auto?Math.max(.18,108/n.rpm):.25;if(this._sinceShot>u&&this._shot>0&&(this._recovering+=this._climb*n.recover,this._climb=0,this._shot=0),this._recovering>0){let n=this._recovering*Math.min(1,e*9);t.pitchObj.rotation.x-=n,this._recovering-=n,this._recovering<1e-5&&(this._recovering=0)}}_thinWallBeforeTarget(e){let t=this.weapon;if(!(e>0)||!t?.hitObjects)return null;let n=Qy;n.setFromCamera($y,this.camera);let r=n.intersectObjects(t.hitObjects,!1).filter(e=>e.object.visible),i=r[0];if(!i||i.object.userData.dummy||!i.object.layers.isEnabled(1))return null;let a=i.object.geometry?.boundingBox??(i.object.geometry?.computeBoundingBox(),i.object.geometry?.boundingBox);if(!a)return null;eb.copy(i.object.matrixWorld).invert();let o=n.ray.direction;if(tb.copy(i.point).addScaledVector(o,e+.02).applyMatrix4(eb),a.containsPoint(tb)||(rb.origin.copy(tb),rb.direction.copy(o).negate().transformDirection(eb),!rb.intersectBox(a,nb)))return null;nb.applyMatrix4(i.object.matrixWorld);let s=i.distance+(e+.02)-nb.distanceTo(tb.applyMatrix4(i.object.matrixWorld));return r.find(e=>e.object!==i.object&&e.distance>s-.01)?.object.userData.dummy?i.object:null}fire(e){let t=this.weapon,n=this.profile;if(!n)return t.tryFire();let r=t._lastFireMs??0,i=e.pitchObj.rotation.x,a=e.root.rotation.y,o=this.camera,s=o.rotation.x,c=o.rotation.y,l=Math.sqrt(Math.random())*this.spreadDeg*Ky*.5,u=Math.random()*Math.PI*2;o.rotation.x=s+Math.sin(u)*l,o.rotation.y=c+Math.cos(u)*l,o.updateMatrixWorld(!0);let d=e.root.position,f=n.falloff?n.falloff.map(([e,t])=>[e*this.mods.range,t]):null,p=this._thinWallBeforeTarget(n.pen??0);rc.active={x:d.x,z:d.z,falloff:f,pen:p?Zy:1},p&&(p.visible=!1);let m;try{m=t.tryFire()}finally{p&&(p.visible=!0),rc.active=null,o.rotation.x=s,o.rotation.y=c,o.updateMatrixWorld(!0)}if(!m)return m;e.pitchObj.rotation.x=i,e.root.rotation.y=a,t._recoilPitch!==void 0&&(t._recoilPitch=0,t._recoilYaw=0);let[h,g]=Xy(n.recoil,this._shot),_=this.mods.recoil*(1-.15*this.adsProgress);if(e.pitchObj.rotation.x=Math.min(Math.PI/2,e.pitchObj.rotation.x+h*_),e.root.rotation.y-=g*_,this._climb+=h*_,this._recovering=0,this._shot++,this._sinceShot=0,n.auto&&n.rpm>0){let e=6e4/n.rpm;r&&t._lastFireMs-r<e*1.5&&(t._lastFireMs=r+e)}let v=Math.sin(this._shot*2.3)*.25;return ky.kick(n.punch*(1-.4*this.adsProgress),-n.punch*v*.3,n.punch*v*.4),m}},ab=class{constructor(e,{onEarned:t}={}){this.effects=e,this.onEarned=t,this.count=0,this.ready=[],this._picks=Uy.streaks(),this._el=this._buildHud(),za.onChange(()=>this._render())}refresh(){this._picks=Uy.streaks(),this._render()}onKill(){this.count++;for(let e of this._picks)e.kills===this.count&&(this.ready.push(e.id),this.onEarned?.(e));this._render()}onDeath(){this.count=0,this._render()}use(){let e=this.ready.shift();return e?(this.effects[e]?.(),this._render(),e):null}reset(){this.count=0,this.ready=[],this.refresh()}_buildHud(){if(typeof document>`u`)return null;let e=document.createElement(`div`);return e.id=`killstreak-hud`,e.setAttribute(`aria-label`,`Killstreaks`),document.getElementById(`hud`)?.appendChild(e)??document.body.appendChild(e),e}_render(){let e=this._el;e&&e.replaceChildren(...this._picks.map(e=>{let t=document.createElement(`div`),n=this.ready.includes(e.id);t.className=`ks-row`+(n?` ready`:this.count>=e.kills?` used`:``);let r=document.createElement(`span`);r.className=`ks-kills`,r.textContent=n?za.touch?`✓`:za.label(`killstreak`):`${Math.min(this.count,e.kills)}/${e.kills}`;let i=document.createElement(`span`);return i.textContent=e.name,t.append(r,i),t}))}},ob=[[`RangerRifle`,`Ranger Rifle`],[`MoonRifle`,`Moon Rifle`],[`StarGun`,`Star Gun`],[`MeteorMinigun`,`Meteor Minigun`],[`MoonShotgun`,`Moon Shotgun`],[`CraterMaker`,`Crater Maker`],[`MoonSniper`,`Moon Sniper`],[`MoonPistol`,`Moon Pistol`],[`EclipseRifle`,`Eclipse Rifle`],[`LifelineCarbine`,`Lifeline Carbine`],[`NebulaBeam`,`Nebula Beam`],[`VoidCannon`,`Void Cannon`]],sb=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r},cb={isOpen:!1,_root:null,_gun:`RangerRifle`,onShop:null,open(e){e&&ob.some(([t])=>t===e)&&(this._gun=e),this._root||this._build(),this._root.hidden=!1,this.isOpen=!0,this._render(),this._root.querySelector(`.lo-close`)?.focus()},close(){this._root&&(this._root.hidden=!0),this.isOpen=!1},_build(){let e=sb(`div`);e.id=`loadout-panel`,e.setAttribute(`role`,`dialog`),e.setAttribute(`aria-modal`,`true`),e.setAttribute(`aria-label`,`Loadout`),e.addEventListener(`click`,t=>{t.target===e&&this.close()}),e.addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.stopPropagation(),this.close())}),e.addEventListener(`mousedown`,e=>e.stopPropagation()),document.body.appendChild(e),this._root=e},_render(){let e=this._gun,t=sb(`div`,`lo-card`),n=sb(`div`,`lo-head`);n.append(sb(`h2`,null,`Loadout`));let r=sb(`button`,`lo-close`,`✕`);r.setAttribute(`aria-label`,`Close loadout`),r.addEventListener(`click`,()=>this.close()),n.append(r),t.append(n);let i=sb(`div`,`lo-tabs`);i.setAttribute(`role`,`tablist`);for(let[t,n]of ob){let r=sb(`button`,`lo-tab`+(t===e?` active`:``),`${n} · ${Uy.level(t)}`);r.setAttribute(`role`,`tab`),r.setAttribute(`aria-selected`,String(t===e)),r.addEventListener(`click`,()=>{this._gun=t,this._render()}),i.append(r)}t.append(i);let a=Uy.level(e),o=Uy.xp(e),s=My(a),c=My(Math.min(10,a+1)),l=sb(`div`,`lo-level`);l.append(sb(`span`,null,a>=10?`Level ${a} · Mastered`:`Level ${a}`));let u=sb(`div`,`lo-bar`),d=sb(`div`,`lo-fill`);d.style.width=a>=10?`100%`:`${Math.round((o-s)/Math.max(1,c-s)*100)}%`,u.append(d),l.append(u,sb(`span`,`lo-xp`,a>=10?`${o} XP`:`${o-s} / ${c-s} XP`)),t.append(l);let f=Uy.equipped(e),p=sb(`div`,`lo-slots`);for(let t of Ny){let n=sb(`div`,`lo-slot`);n.append(sb(`h3`,null,Py[t]));let r=sb(`button`,`lo-att`+(f[t]?``:` on`),`None`);r.setAttribute(`aria-pressed`,String(!f[t])),r.addEventListener(`click`,()=>{Uy.setEquipped(e,t,null),this._render()}),n.append(r);for(let r of Fy.filter(e=>e.slot===t)){let i=Uy.isUnlocked(e,r.id),a=sb(`button`,`lo-att`+(f[t]===r.id?` on`:``)+(i?``:` locked`));a.append(sb(`strong`,null,r.name),sb(`small`,null,i?r.desc:`Unlocks at level ${r.level}`)),a.disabled=!i,a.setAttribute(`aria-pressed`,String(f[t]===r.id)),a.addEventListener(`click`,()=>{Uy.setEquipped(e,t,r.id),this._render()}),n.append(a)}p.append(n)}t.append(p);let m=sb(`div`,`lo-streaks lo-traits`);m.append(sb(`h3`,null,`Trait: one active (press X in a match to use)`));let h=sb(`div`,`lo-streak-row`),g=Y.trait();for(let e of Kh){let t=Y.owns(e.id),n=g?.id===e.id,r=sb(`button`,`lo-att`+(n?` on`:``));r.dataset.trait=e.id,r.append(sb(`strong`,null,e.name),sb(`small`,null,t?e.desc:`${e.desc}. ${Y.lockedText(e.id)}`)),r.setAttribute(`aria-pressed`,String(n)),r.addEventListener(`click`,()=>{t?(Y.setTrait(n?null:e.id),this._render()):(this.close(),this.onShop?.())}),h.append(r)}m.append(h),t.append(m);let _=sb(`div`,`lo-streaks`);_.append(sb(`h3`,null,`Killstreaks — three active (press 4 in a match to use)`));let v=new Set(Uy.streaks().map(e=>e.id)),y=sb(`div`,`lo-streak-row`);for(let e of Ly){let t=sb(`button`,`lo-att`+(v.has(e.id)?` on`:``));t.append(sb(`strong`,null,`${e.kills} · ${e.name}`),sb(`small`,null,e.desc)),t.setAttribute(`aria-pressed`,String(v.has(e.id))),t.addEventListener(`click`,()=>{if(v.has(e.id))return;let t=[...v].map(e=>Ly.find(t=>t.id===e)).sort((t,n)=>Math.abs(t.kills-e.kills)-Math.abs(n.kills-e.kills))[0];Uy.setStreaks([...v].filter(e=>e!==t.id).concat(e.id)),this._render()}),y.append(t)}_.append(y),t.append(_),t.append(sb(`p`,`lo-note`,`Guns earn XP from hits and kills. Choices are saved on this device.`)),this._root.replaceChildren(t)}},lb=null,ub=!1,db=null,fb=null,pb={},mb=`rifleman`,hb=null,gb=null,_b=!1,vb=``,yb=(e,t,...n)=>{let r=document.createElement(e);return t&&(r.className=t),r.append(...n),r},bb=e=>`#${e.toString(16).padStart(6,`0`)}`;function xb(e,t,n,r){let i=yb(`button`,t,e);return i.type=`button`,n!==null&&i.setAttribute(`aria-pressed`,String(n)),i.addEventListener(`click`,r),i}function Sb({id:e,title:t,tier:n,color:r,desc:i,on:a,use:o,art:s}){let c=!e||Y.owns(e),l=yb(`div`,`sh-card`+(a?` on`:``));if(l.dataset.item=e??`none`,s&&l.append(s),n){let e=yb(`div`,`sh-tier`,n);e.style.color=r,l.append(e)}l.append(yb(`div`,`sh-name`,t)),i&&l.append(yb(`div`,`sh-desc`,i));let u=!c&&e.endsWith(`_holder`),d=xb(a?`In use`:c?`Use`:u?Y.lockedText(e):gb===e?`Confirm: ${Y.lockedText(e)}`:Y.lockedText(e),`sh-buy`+(c?``:gb===e?` confirm`:` price`),a,async()=>{if(c){o(),vb=`${t} is on.`,wb();return}if(gb!==e){gb=e,vb=`Click again to spend ${Y.lockedText(e)} on ${t}.`,wb();return}gb=null,_b=!0,vb=`Buying…`,wb();let n=await Y.buy(e,t);_b=!1,vb=n.text,n.ok&&o(),wb()});return d.disabled=_b||a||u,l.append(d),l}function Cb(e,t){let n=fb?.(e,t);if(n)return n.className=`sh-pic`,n;let r=yb(`div`,`sh-swatch`);return r.style.background=t?`linear-gradient(120deg, ${bb(t.body)} 55%, ${bb(t.emissive)} 55%)`:`linear-gradient(120deg, #3a465e 55%, #9fc4ff 55%)`,r}function wb(){if(!lb)return;let e=document.activeElement?.closest?.(`.sh-card`)?.dataset.item,t=Th.find(e=>e.role===mb);t&&!t.guns.includes(hb)&&(hb=t.guns[0]);let n=yb(`div`,`sh-box`),r=yb(`div`,`sh-balance`,Y.points===null?`Sign in with your wallet in the main menu to spend Fox Points`:`${Y.points.toLocaleString(`en-US`)} Fox Points`);n.append(yb(`div`,`sh-head`,yb(`h2`,``,`Shop`),r,xb(`Close`,`sh-close`,null,Db)));let i=yb(`div`,`sh-tabs`);for(let[e,t]of[...Th.map(e=>[e.role,e.name]),[`traits`,`Traits`]])i.append(xb(t,`sh-tab`,e===mb,()=>{mb=e,gb=null,vb=``,wb()}));n.append(i);let a=yb(`div`,`sh-grid`);if(t){let e=yb(`div`,`sh-tabs sh-guns`);for(let n of t.guns)e.append(xb(Y.ownsGun(n)?pb[n]:`${pb[n]} · locked`,`sh-tab`,n===hb,()=>{hb=n,gb=null,vb=``,wb()}));if(n.append(e),!Y.ownsGun(hb))a.append(Sb({id:`gun_${hb}`,title:pb[hb],tier:`Gun`,color:bb(t.color),desc:`Unlocks for ${t.name}`,on:!1,use(){},art:Cb(hb,null)}));else{let e=Y.skin(hb);a.append(Sb({id:null,title:`Standard`,tier:`Free`,color:`#9fb4dc`,on:!e,use:()=>Y.setSkin(hb,null),art:Cb(hb,null)}));for(let t of Y.skins(hb))a.append(Sb({id:t.id,title:t.name,tier:t.tier,color:t.color,on:e?.id===t.id,use:()=>Y.setSkin(hb,t.id),art:Cb(hb,t)}))}}else{let e=Y.trait();n.append(yb(`p`,`sh-note`,`One trait at a time, with any class. Press X in a match to use it.`));for(let t of Kh)a.append(Sb({id:t.id,title:t.name,desc:`${t.desc}. Ready again after ${t.cooldown} seconds.`,on:e?.id===t.id,use:()=>Y.setTrait(t.id)}))}let o=yb(`div`,`sh-msg`,vb);o.setAttribute(`role`,`status`),n.append(a,o);let s=lb.scrollTop;lb.replaceChildren(n),lb.scrollTop=s,e&&lb.querySelector(`[data-item="${e}"] button`)?.focus()}var Tb=`
#shop-panel { position: fixed; inset: 0; z-index: 210; overflow: auto; background: rgba(2,4,14,0.92); color: #fff; font-family: 'Orbitron', monospace; display: grid; place-items: center; padding: 20px; box-sizing: border-box; }
#shop-panel[hidden] { display: none; }
:where(#shop-panel) button { font: inherit; color: inherit; cursor: pointer; }
#shop-panel button:focus-visible { outline: 2px solid #66ddff; outline-offset: 2px; }
.sh-box { width: min(1080px, 100%); box-sizing: border-box; background: #0b1226; border: 1px solid rgba(120,170,255,0.25); border-radius: 10px; padding: 18px 20px; }
.sh-head { display: flex; align-items: center; gap: 16px; }
.sh-head h2 { margin: 0; font-size: 20px; }
.sh-balance { margin-left: auto; font-size: 13px; color: #ffcf6a; }
.sh-close { background: none; border: 1px solid rgba(255,255,255,0.25); border-radius: 6px; padding: 7px 14px; font-size: 12px; }
.sh-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.sh-tab { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.14); border-radius: 6px; padding: 9px 16px; font-size: 13px; }
.sh-tab[aria-pressed="true"] { border-color: #66ddff; background: rgba(102,221,255,0.16); }
.sh-guns .sh-tab { font-size: 11px; padding: 7px 11px; }
.sh-note { font-size: 12px; color: #b4c4e6; margin: 14px 0 0; }
.sh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; margin-top: 14px; }
.sh-card { display: flex; flex-direction: column; gap: 6px; background: #0c1630; border: 1px solid rgba(150,185,255,0.2); border-radius: 8px; padding: 12px; }
.sh-card.on { border-color: #ffcc44; }
.sh-pic { width: 100%; height: 76px; object-fit: contain; }
.sh-swatch { height: 44px; border-radius: 5px; }
.sh-tier { font-size: 11px; font-weight: 700; }
.sh-name { font-size: 14px; font-weight: 700; }
.sh-desc { font-size: 11px; line-height: 1.5; color: #b4c4e6; }
.sh-buy { margin-top: auto; padding: 9px; font-size: 12px; background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; }
#shop-panel .sh-buy.price { border-color: #ffb02e; }
#shop-panel .sh-buy.confirm { background: #ffb02e; color: #04060f; font-weight: 700; }
.sh-buy:disabled { opacity: 0.55; cursor: default; }
.sh-msg { min-height: 18px; margin-top: 14px; font-size: 12px; line-height: 1.5; text-align: center; }
`;function Eb(e){lb||(document.head.append(yb(`style`,``,Tb)),lb=yb(`div`),lb.id=`shop-panel`,lb.setAttribute(`role`,`dialog`),lb.setAttribute(`aria-modal`,`true`),lb.setAttribute(`aria-label`,`Shop`),lb.addEventListener(`mousedown`,e=>e.stopPropagation()),lb.addEventListener(`click`,e=>e.stopPropagation()),lb.addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.stopPropagation(),Db())}),document.body.append(lb)),{names:pb,picture:fb=null,onClose:db=null}=e,mb=e.role===`traits`||Th.some(t=>t.role===e.role)?e.role:Th[0].role,hb=e.gun??null,gb=null,vb=``,lb.hidden=!1,ub=!0,document.exitPointerLock(),wb(),lb.querySelector(`.sh-close`).focus(),Y.refresh().then(()=>{ub&&!_b&&wb()})}function Db(){if(!ub)return;lb.hidden=!0,ub=!1,gb=null;let e=db;db=null,e?.()}var Ob=()=>ub,kb=null;async function Ab(e){if(!e)return!1;if(kb?.wallet===e)return kb.holder;let t=await ig.api(`/api/rangers`);return!t.ok||t.data.verified===!1?!1:(kb={wallet:e,holder:(t.data.rangers?.length??0)>0},kb.holder)}var jb={low:{label:`Low`,pixelRatioMax:1,shadowsEnabled:!1,bloomEnabled:!1,bloomStrength:0,bloomThreshold:1,bloomRadius:.4},medium:{label:`Medium`,pixelRatioMax:1.5,shadowsEnabled:!0,bloomEnabled:!0,bloomStrength:.35,bloomThreshold:.9,bloomRadius:.38},high:{label:`High`,pixelRatioMax:2,shadowsEnabled:!0,bloomEnabled:!0,bloomStrength:.55,bloomThreshold:.85,bloomRadius:.4}},Mb=class{constructor(e,t){this._renderer=e,this._postfx=t,this._current=`high`,this._detectAndApply()}get current(){return this._current}apply(e,t=!0){let n=jb[e];if(!n)return;this._current=e;let r=this._renderer;if(r.setPixelRatio(Math.min(window.devicePixelRatio,n.pixelRatioMax)),r.setSize(window.innerWidth,window.innerHeight),r.shadowMap.enabled=n.shadowsEnabled,this._postfx?.bloom){let e=this._postfx.bloom;this._postfx.quality=n.bloomEnabled?2:+!!n.shadowsEnabled,e.strength=n.bloomStrength,e.threshold=n.bloomThreshold,e.radius=n.bloomRadius}if(t)try{localStorage.setItem(`mr_graphics`,e)}catch{}}_detectAndApply(){try{let e=localStorage.getItem(`mr_graphics`);if(e&&jb[e]){this.apply(e);return}}catch{}if(za.isPhone){this.apply(`low`,!1);return}let e=navigator.deviceMemory??4,t=navigator.hardwareConcurrency??4;e<=2||t<=2?this.apply(`low`):e<=4||t<=4?this.apply(`medium`):this.apply(`high`)}},Nb=new class{constructor(){this._ctx=null,this._layers={},this._active=new Set,this._mapId=null,this._enabled=!0,this._masterGain=null}init(){this._ctx||(this._ctx=new(window.AudioContext||window.webkitAudioContext),this._masterGain=this._ctx.createGain(),this._masterGain.gain.value=.18,this._masterGain.connect(this._ctx.destination),this._buildLayers())}_buildLayers(){let e=this._ctx;this._layers.cityDrone=this._drone([55,110,165],[.55,.35,.18],.9,1.4),this._layers.cityTraffic=this._wind(800,3200,.08,.3),this._layers.stationHum=this._drone([40,80,160,240],[.6,.4,.2,.1],.8,.9),this._layers.stationVent=this._noise(200,1800,.055,.25),this._layers.corridor=this._noise(400,3e3,.04,.18),this._layers.hubHum=this._drone([70,140,280],[.5,.3,.15],1,.5);for(let t of Object.values(this._layers))t.gain.gain.setValueAtTime(0,e.currentTime)}_drone(e,t,n,r){let i=this._ctx,a=i.createGain();a.connect(this._masterGain);for(let o=0;o<e.length;o++){let s=i.createOscillator();s.type=`sawtooth`,s.frequency.value=e[o];let c=i.createOscillator();c.frequency.value=n*(.8+Math.random()*.4);let l=i.createGain();l.gain.value=r/100*e[o]*.015,c.connect(l),l.connect(s.frequency);let u=i.createGain();u.gain.value=t[o]*.06,s.connect(u),u.connect(a),s.start(),c.start()}return{gain:a}}_noise(e,t,n,r=.3){let i=this._ctx,a=i.sampleRate*2,o=i.createBuffer(1,a,i.sampleRate),s=o.getChannelData(0);for(let e=0;e<a;e++)s[e]=Math.random()*2-1;let c=i.createBufferSource();c.buffer=o,c.loop=!0;let l=i.createBiquadFilter();l.type=`bandpass`,l.frequency.value=(e+t)/2,l.Q.value=r;let u=i.createGain();return u.gain.value=n,c.connect(l),l.connect(u),u.connect(this._masterGain),c.start(),{gain:u}}_wind(e,t,n){let r=this._ctx,i=r.sampleRate*4,a=r.createBuffer(1,i,r.sampleRate),o=a.getChannelData(0),s=0;for(let e=0;e<i;e++)s=s*.998+(Math.random()*2-1)*.002,o[e]=s;let c=r.createBufferSource();c.buffer=a,c.loop=!0;let l=r.createBiquadFilter();l.type=`highpass`,l.frequency.value=e;let u=r.createBiquadFilter();u.type=`lowpass`,u.frequency.value=t;let d=r.createGain();return d.gain.value=n,c.connect(l),l.connect(u),u.connect(d),d.connect(this._masterGain),c.start(),{gain:d}}update(e,t,n,r){if(!this._ctx||!this._enabled)return;this._ctx.state===`suspended`&&this._ctx.resume();let i=`default`;if(r){for(let e of r)if(t.x>=e.xMin&&t.x<=e.xMax&&t.z>=e.zMin&&t.z<=e.zMax){i=e.name;break}}let a=this._ctx.currentTime,o=1.2;if(n===`moon_city`)this._fade(`cityDrone`,i===`Market Square`?.6:.3,o,a),this._fade(`cityTraffic`,i===`East Arcade`||i===`West Alley`?.55:.2,o,a),this._fade(`stationHum`,0,o,a),this._fade(`stationVent`,0,o,a),this._fade(`corridor`,0,o,a),this._fade(`hubHum`,0,o,a);else if(n===`space_station`){let e=i===`North Corridor`||i===`South Corridor`,t=i===`Hub`;this._fade(`stationHum`,t?.7:.35,o,a),this._fade(`stationVent`,.25,o,a),this._fade(`corridor`,e?.5:0,o,a),this._fade(`hubHum`,t?.5:0,o,a),this._fade(`cityDrone`,0,o,a),this._fade(`cityTraffic`,0,o,a)}}_fade(e,t,n,r){let i=this._layers[e];i&&(i.gain.gain.cancelScheduledValues(r),i.gain.gain.linearRampToValueAtTime(t,r+n))}setEnabled(e){if(this._enabled=e,this._masterGain){let t=this._ctx.currentTime;this._masterGain.gain.cancelScheduledValues(t),this._masterGain.gain.linearRampToValueAtTime(e?.18:0,t+.5)}}},Pb={mouse:[{icon:`⌨️`,title:`Move`,body:`W A S D to move · Shift to sprint · Space to jump or climb`},{icon:`🎯`,title:`Aim & Shoot`,body:`Mouse to aim · Left-click to fire · Right-click for a closer aim`},{icon:`🔫`,title:`Weapons`,body:`1 Primary · 2 Pistol · 3 Knife · R to reload · E Ability · Q Ultimate`}],touch:[{icon:`👍`,title:`Move`,body:`Left thumb moves. Push it all the way up to sprint`},{icon:`🎯`,title:`Aim & Shoot`,body:`Drag anywhere on the right to aim. You can keep dragging while you hold fire`},{icon:`📱`,title:`Best view`,body:`Turn your phone sideways to play`}],pad:[{icon:`🎮`,title:`Move`,body:`Left stick moves, press it to sprint · Right stick looks`},{icon:`🎯`,title:`Aim & Shoot`,body:`Right trigger fires · Left trigger aims`},{icon:`🔫`,title:`Skills`,body:`Left bumper: ability · Right bumper: ultimate · Top button: switch gun`}]},Fb=2e4,Ib=6e4,Lb=`moonrangers_visited`,Rb=null,zb=0,Bb=null,Vb=null,Hb=null,Ub={init(e){Hb=e??(()=>{}),Wb()}};function Wb(){Rb=document.createElement(`div`),Rb.id=`onboarding`,Rb.innerHTML=`
    <div id="ob-title">
      <div id="ob-logo">🌙</div>
      <h1>MOON RANGERS FPS</h1>
      <p>Free browser FPS · 5v5 Hero Shooter</p>
      <div id="ob-tip-box">
        <div id="ob-tip-icon"></div>
        <div id="ob-tip-title"></div>
        <div id="ob-tip-body"></div>
      </div>
      <div id="ob-bar-wrap"><div id="ob-bar"></div></div>
      <div id="ob-timer">Auto-continuing in <span id="ob-secs">60</span>s</div>
      <button id="ob-skip">Skip intro →</button>
    </div>
  `,document.body.appendChild(Rb);let e=document.createElement(`style`);e.textContent=`
    #onboarding { position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;
                  background:#07080f;font-family:'Nunito',sans-serif; }
    #ob-title { text-align:center;max-width:480px;padding:40px 32px; }
    #ob-logo  { font-size:4rem;margin-bottom:8px;animation:ob-pulse 2s ease-in-out infinite; }
    @keyframes ob-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
    #ob-title h1 { font-family:'Baloo 2',sans-serif;font-size:2.2rem;font-weight:800;
                   color:#7eb8ff;letter-spacing:2px;margin-bottom:6px; }
    #ob-title > p { color:#7a8fb0;font-size:14px;margin-bottom:28px; }
    #ob-tip-box { background:#0d1020;border:1px solid #1e2a4a;border-radius:12px;padding:20px 24px;
                  margin-bottom:20px;min-height:90px;transition:opacity 0.35s; }
    #ob-tip-icon  { font-size:2rem;margin-bottom:6px; }
    #ob-tip-title { font-family:'Baloo 2',sans-serif;font-size:1.1rem;font-weight:700;
                    color:#7eb8ff;margin-bottom:4px; }
    #ob-tip-body  { font-size:13px;color:#7a8fb0;line-height:1.5; }
    #ob-bar-wrap  { background:#111827;border-radius:4px;height:4px;margin-bottom:10px;overflow:hidden; }
    #ob-bar       { height:100%;width:0%;background:#7eb8ff;transition:width 0.3s linear; }
    #ob-timer     { font-size:12px;color:#4a6080;margin-bottom:16px; }
    #ob-skip      { background:#1a2a50;color:#7eb8ff;border:1px solid #3a5a9a;border-radius:8px;
                    padding:9px 28px;font:700 13px 'Nunito',sans-serif;cursor:pointer; }
    #ob-skip:hover{ background:#243760; }
    @media (max-height: 480px) {
      #ob-title { padding:10px 24px; } #ob-logo { display:none; } #ob-title h1 { font-size:1.4rem; } #ob-title > p { margin-bottom:10px; }
      #ob-tip-box { padding:10px 18px; margin-bottom:12px; min-height:0; } #ob-timer { margin-bottom:10px; } #ob-skip { padding:12px 32px; }
    }
  `,document.head.appendChild(e),Gb(0),Kb(),document.getElementById(`ob-skip`).addEventListener(`click`,qb)}function Gb(e){let t=Pb[za.mode],n=t[e%t.length],r=document.getElementById(`ob-tip-box`);r&&(r.style.opacity=`0`,setTimeout(()=>{document.getElementById(`ob-tip-icon`).textContent=n.icon,document.getElementById(`ob-tip-title`).textContent=n.title,document.getElementById(`ob-tip-body`).textContent=n.body,r.style.opacity=`1`},350))}function Kb(){let e=0,t=document.getElementById(`ob-secs`),n=document.getElementById(`ob-bar`);Bb=setInterval(()=>{zb++,Gb(zb)},Fb),Vb=setInterval(()=>{e+=500;let r=Math.max(0,Math.ceil((Ib-e)/1e3));t&&(t.textContent=r),n&&(n.style.width=`${Math.min(100,e/Ib*100)}%`),e>=Ib&&qb()},500)}function qb(){if(clearInterval(Bb),clearInterval(Vb),Rb){let e=Rb;Rb=null,e.style.opacity=`0`,e.style.pointerEvents=`none`,setTimeout(()=>e.remove(),400)}localStorage.setItem(Lb,`1`),Hb?.()}var Jb=50,Yb=`moonrangers_xp`,Xb=`moonrangers_level`;function Zb(e){return Math.floor(100*Math.max(1,e)**1.4)}function Qb(){return{xp:parseInt(localStorage.getItem(Yb)??`0`,10),level:parseInt(localStorage.getItem(Xb)??`1`,10)}}function $b(e){localStorage.setItem(Yb,String(e.xp)),localStorage.setItem(Xb,String(e.level))}var ex={get level(){return parseInt(localStorage.getItem(Xb)??`1`,10)},get xp(){return parseInt(localStorage.getItem(Yb)??`0`,10)},get xpToNext(){return Zb(this.level)},addXP(e){let{xp:t,level:n}=Qb(),r=!1;for(t+=Math.max(0,Math.floor(e));n<Jb&&t>=Zb(n);)t-=Zb(n),n++,r=!0;return n>=Jb&&(n=Jb),$b({xp:t,level:n}),{level:n,xp:t,xpToNext:Zb(n),leveledUp:r}},matchXp(e=0,t=0,n=!1){return e*15+t*5+(n?50:0)}},tx=[{label:`Bronze`,min:0,max:899,color:`#cd7f32`},{label:`Silver`,min:900,max:1099,color:`#c0c0c0`},{label:`Gold`,min:1100,max:1299,color:`#ffd700`},{label:`Platinum`,min:1300,max:1499,color:`#44c8f0`},{label:`Diamond`,min:1500,max:1699,color:`#b388ff`},{label:`Moon`,min:1700,max:99999,color:`#fff2a8`}],nx=`moonrangers_mmr`,rx={get mmr(){return parseInt(localStorage.getItem(nx)??`1000`,10)},setMmr(e){let t=this.mmr;return localStorage.setItem(nx,String(Math.max(0,Math.min(99999,Math.round(e))))),{prev:t,current:this.mmr}},getRank(e=this.mmr){return tx.find(t=>e>=t.min&&e<=t.max)??tx[0]},updateBadge(){let e=document.getElementById(`rank-badge`);if(!e){e=document.createElement(`div`),e.id=`rank-badge`;let t=document.getElementById(`rs-tools`);t&&t.prepend(e)}let t=this.getRank();e.textContent=t.label,e.style.background=t.color+`22`,e.style.color=t.color,e.style.border=`1px solid ${t.color}55`},showRankChange(e,t){let n=this.getRank(e),r=this.getRank(t),i=r.min>n.min,a=r.max<n.max,o=null;if(i&&(o=`↑ PROMOTED to ${r.label}!`),a&&(o=`↓ Dropped to ${r.label}`),!o)return;let s=document.createElement(`div`);s.textContent=o,s.style.cssText=`position:fixed;bottom:100px;left:50%;transform:translateX(-50%);
      background:rgba(0,0,0,0.85);color:${r.color};padding:10px 24px;border-radius:10px;
      font:700 15px sans-serif;z-index:980;opacity:1;transition:opacity 0.5s;`,document.body.appendChild(s),setTimeout(()=>{s.style.opacity=`0`,setTimeout(()=>s.remove(),600)},3500)}},ix=`moonrangers_challenges_progress`,ax=[{id:`kills_5`,event:`kill`,goal:5,label:`Get 5 kills in matches`,xp:50,fp:10},{id:`wins_2`,event:`win`,goal:2,label:`Win 2 matches`,xp:75,fp:15},{id:`headshots_3`,event:`headshot`,goal:3,label:`Get 3 headshots`,xp:40,fp:10},{id:`matches_3`,event:`match_start`,goal:3,label:`Play 3 matches`,xp:60,fp:10},{id:`ults_5`,event:`ult_used`,goal:5,label:`Use your Ultimate 5 times`,xp:50,fp:10},{id:`double_3`,event:`double_kill`,goal:3,label:`Get 3 Double Kills`,xp:80,fp:20}],ox={id:`play_10`,event:`match_start`,goal:10,label:`Play 10 matches`,xp:300,fp:50};function sx(){let e=new Date;return e.setUTCHours(0,0,0,0),e.getTime()}function cx(){let e=new Date,t=e.getUTCDay(),n=t===0?-6:1-t;return e.setUTCDate(e.getUTCDate()+n),e.setUTCHours(0,0,0,0),e.getTime()}function lx(){let e=Math.floor(Date.now()/864e5),t=[];for(let n=0;n<3;n++)t.push(ax[(e+n)%ax.length]);return t}function ux(){try{return JSON.parse(localStorage.getItem(ix)??`{}`)}catch{return{}}}function dx(e){localStorage.setItem(ix,JSON.stringify(e))}var fx={getDailies(){return lx()},getWeekly(){return ox},progress(e,t=1){let n=ux(),r=sx(),i=cx();for(let i of lx()){if(i.event!==e)continue;let a=`daily_${i.id}_${r}`;if(n[a+`_done`])continue;let o=(n[a]??0)+t;n[a]=o,o>=i.goal?(n[a+`_done`]=1,dx(n),px(i)):dx(n)}let a=ox;if(a.event===e){let e=`weekly_${a.id}_${i}`;if(!n[e+`_done`]){let r=(n[e]??0)+t;n[e]=r,r>=a.goal?(n[e+`_done`]=1,dx(n),px(a)):dx(n)}}},getProgressFor(e,t=!1){let n=ux(),r=t?cx():sx(),i=`${t?`weekly`:`daily`}_${e.id}_${r}`;return{current:n[i]??0,goal:e.goal,done:!!n[i+`_done`]}}};async function px(e){let t=document.createElement(`div`);t.textContent=`✅ Challenge complete: ${e.label} (+${e.fp} Fox Points)`,t.style.cssText=`position:fixed;bottom:80px;left:50%;transform:translateX(-50%);
    background:rgba(0,0,0,0.88);color:#7eb8ff;padding:10px 22px;border-radius:10px;
    font:700 13px sans-serif;z-index:970;opacity:1;transition:opacity 0.5s;white-space:nowrap;`,document.body.appendChild(t),setTimeout(()=>{t.style.opacity=`0`,setTimeout(()=>t.remove(),600)},4e3),ig.isConnected&&await ig.api(`/api/game/challenge-complete`,{method:`POST`,body:{challenge_id:e.id}})}var mx=null,hx=!1;function gx(e,t){return Math.min(100,Math.round(e/t*100))}function _x(e,t){let{current:n,goal:r,done:i}=fx.getProgressFor(e,t),a=gx(n,r),o=t?`Weekly`:`Daily`,s=t?`#b388ff`:`#7eb8ff`;return`
    <div style="margin-bottom:14px;opacity:${i?.5:1}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <span style="font:700 12px sans-serif;color:#fff">${i?`✅ `:``}${e.label}</span>
        <span style="font:500 10px sans-serif;color:${s};border:1px solid ${s}44;
          padding:1px 7px;border-radius:20px">${o}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <div style="flex:1;height:6px;background:#333;border-radius:4px;overflow:hidden">
          <div style="width:${a}%;height:100%;background:${i?`#4caf50`:s};
            border-radius:4px;transition:width 0.3s"></div>
        </div>
        <span style="font:500 11px sans-serif;color:#aaa;min-width:40px;text-align:right">
          ${n}/${r}
        </span>
      </div>
      <div style="font:400 10px sans-serif;color:#777;margin-top:2px">
        ${`+${e.fp} Fox Points · `}+${e.xp} XP
      </div>
    </div>
  `}function vx(){if(!mx)return;let e=fx.getDailies(),t=fx.getWeekly();mx.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <span style="font:700 15px sans-serif;color:#fff">Challenges</span>
      <button id="ch-close" type="button" aria-label="Close" style="background:none;border:none;color:#888;font:700 18px sans-serif;padding:8px 12px;cursor:pointer">×</button>
    </div>
    <div style="font:600 11px sans-serif;color:#7eb8ff;letter-spacing:0.5px;
      text-transform:uppercase;margin-bottom:10px">Daily</div>
    ${e.map(e=>_x(e,!1)).join(``)}
    <div style="font:600 11px sans-serif;color:#b388ff;letter-spacing:0.5px;
      text-transform:uppercase;margin:14px 0 10px">Weekly</div>
    ${_x(t,!0)}
  `,document.getElementById(`ch-close`).addEventListener(`click`,()=>yx.hide())}var yx={init(){mx=document.createElement(`div`),mx.id=`challenge-panel`,mx.style.cssText=`
      display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      width:min(320px,92vw);max-height:92vh;overflow-y:auto;box-sizing:border-box;background:rgba(10,10,18,0.95);border:1px solid #333;
      border-radius:14px;padding:20px;z-index:950;
      box-shadow:0 8px 32px rgba(0,0,0,0.7);backdrop-filter:blur(6px);
    `,document.body.appendChild(mx),document.addEventListener(`keydown`,e=>{e.code===`KeyC`&&!e.repeat&&e.target?.tagName!==`INPUT`&&!document.pointerLockElement&&!document.body.classList.contains(`playing`)&&(hx?this.hide():this.show())})},show(){mx&&(vx(),mx.style.display=`block`,hx=!0)},hide(){mx&&(mx.style.display=`none`,hx=!1)},refresh(){hx&&vx()}},bx={0:`#7eb8ff`,1:`#ff7e7e`},xx=8,Sx=6e3,Cx=null,wx=0,Tx=null,Ex=null,Dx=null,Ox=!1,kx={init(e,t){Cx=e,wx=t??0,Tx=document.createElement(`div`),Tx.id=`chat-ui`,Tx.style.cssText=`
      position:fixed;bottom:48px;left:12px;width:300px;
      display:flex;flex-direction:column;gap:2px;z-index:940;pointer-events:none;
    `,document.body.appendChild(Tx),Dx=document.createElement(`div`),Dx.id=`chat-messages`,Dx.style.cssText=`display:flex;flex-direction:column;gap:2px;`,Tx.appendChild(Dx),Ex=document.createElement(`input`),Ex.id=`chat-input`,Ex.maxLength=120,Ex.placeholder=`Say something...`,Ex.style.cssText=`
      display:none;margin-top:4px;padding:5px 10px;border-radius:6px;
      background:rgba(0,0,0,0.7);color:#fff;border:1px solid #444;
      font:13px sans-serif;outline:none;pointer-events:auto;width:100%;box-sizing:border-box;
    `,Tx.appendChild(Ex),document.addEventListener(`keydown`,e=>{e.code===`Enter`&&!e.repeat&&!/BUTTON|SELECT/.test(e.target?.tagName)&&(Ox?Mx():Ax()),e.code===`Escape`&&Ox&&jx()})},receive(e,t,n){let r=document.createElement(`div`),i=bx[n??0]??`#ccc`;for(r.style.cssText=`
      background:rgba(0,0,0,0.6);padding:3px 8px;border-radius:5px;
      font:12px sans-serif;color:${i};opacity:1;transition:opacity 0.5s;
      pointer-events:none;
    `,r.textContent=`[${e}] ${t}`,Dx.appendChild(r);Dx.children.length>xx;)Dx.removeChild(Dx.firstChild);setTimeout(()=>{r.style.opacity=`0`,setTimeout(()=>r.parentNode&&Dx.removeChild(r),600)},Sx)}};function Ax(){Ox=!0,Ex.style.display=`block`,Ex.value=``,Ex.focus()}function jx(){Ox=!1,Ex.blur(),Ex.style.display=`none`,Ex.value=``}function Mx(){let e=Ex.value.trim();jx(),e&&Cx&&(Cx(e),kx.receive(`You`,e,wx))}var Nx={go:`▶ Go`,enemy:`! Enemy`,help:`? Help`,defend:`⬡ Defend`},Px={go:`#7eb8ff`,enemy:`#ff7e7e`,help:`#ffdd44`,defend:`#88ff88`},Fx=5,Ix=null,Lx=null,Rx=null,zx=[],Bx=[];function Vx(e,t){let n=new B(Px[e]??`#fff`),r=new C(.25,8,8),i=new L({color:n,transparent:!0,opacity:.9}),a=new z(r,i);return a.position.copy(t).setY(t.y+1.5),a}function Hx(){let e=new Lt;e.layers.enable(1),e.setFromCamera({x:0,y:0},Lx);let t=e.intersectObjects(zx,!0);if(t.length>0)return t[0].point;let n=new R;return Lx.getWorldDirection(n),Lx.getWorldPosition(new R).addScaledVector(n,30)}var Ux={init(e,t,n,r){Ix=e,Lx=t,zx=n,Rx=r,document.addEventListener(`keydown`,e=>{e.code===`KeyG`&&!e.repeat&&!Wx()&&this.placePing(`go`)}),document.addEventListener(`mousedown`,e=>{e.button===1&&(e.preventDefault(),this.placePing(`enemy`))})},placePing(e=`go`){if(!Ix||!Lx)return;let t=Hx(),n=Vx(e,t);Ix.add(n),Bx.push({mesh:n,life:Fx}),Rx?.(e,t.x,t.z),this._showHUD(e)},receiveRemote(e,t,n,r){if(!Ix)return;let i=Vx(e,new R(t,0,n));Ix.add(i),Bx.push({mesh:i,life:Fx}),this._showHUD(e,r)},update(e){for(let t=Bx.length-1;t>=0;t--){let n=Bx[t];n.life-=e,n.life<=0?(Ix.remove(n.mesh),n.mesh.geometry.dispose(),n.mesh.material.dispose(),Bx.splice(t,1)):n.mesh.material.opacity=Math.min(.9,n.life)}},_showHUD(e,t=null){let n=document.getElementById(`ping-hud`);n||(n=document.createElement(`div`),n.id=`ping-hud`,n.style.cssText=`
        position:fixed;top:38%;left:50%;transform:translateX(-50%);
        font:700 14px sans-serif;padding:5px 14px;border-radius:8px;
        background:rgba(0,0,0,0.7);opacity:0;transition:opacity 0.2s;pointer-events:none;
        z-index:930;
      `,document.body.appendChild(n));let r=Nx[e]??e,i=Px[e]??`#fff`;n.textContent=t?`${t}: ${r}`:r,n.style.color=i,n.style.opacity=`1`,clearTimeout(n._t),n._t=setTimeout(()=>{n.style.opacity=`0`},2e3)}};function Wx(){let e=document.activeElement;return e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)}var Gx={audio:{echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0},video:!1},Kx=.015,qx=350,Jx=new Map,Yx=new Set,Xx=null,Zx=null,Qx=null,$x=null,eS=!1,tS=!1,nS=!1,rS=1,iS=!1,aS=()=>{},oS=[];function sS(e){let t=Jx.get(e);t&&(Jx.delete(e),t.pc.close(),t.audio.srcObject=null)}function cS(e,t){if(Jx.has(e))return Jx.get(e);let n=new RTCPeerConnection(Xx),r={pc:n,name:t,polite:Zx.room.sessionId<e,making:!1,ignoring:!1,heardAt:0,audio:new Audio};Jx.set(e,r);let i=t=>Zx?.sendVoiceSignal(e,t);return r.audio.autoplay=!0,r.audio.volume=rS,r.audio.muted=Yx.has(e),n.ontrack=e=>{r.audio.srcObject=e.streams[0]??new MediaStream([e.track]),r.audio.play().catch(()=>{})},n.onicecandidate=e=>{e.candidate&&i({candidate:e.candidate.toJSON()})},n.onnegotiationneeded=async()=>{try{r.making=!0,await n.setLocalDescription(),i({sdp:n.localDescription.toJSON()})}catch(e){console.warn(`[Voice] could not start a call:`,e.message)}finally{r.making=!1}},n.onconnectionstatechange=()=>{n.connectionState===`failed`&&n.restartIce()},r}function lS(e){!e.sender&&Qx&&(e.sender=e.pc.addTrack(Qx,new MediaStream([Qx])))}async function uS({from:e,name:t,data:n}){if(!eS||!Xx)return;let r=cS(e,t),{pc:i}=r;try{if(n.sdp){let t=n.sdp.type===`offer`&&(r.making||i.signalingState!==`stable`);if(r.ignoring=!r.polite&&t,r.ignoring)return;await i.setRemoteDescription(n.sdp),n.sdp.type===`offer`&&(lS(r),await i.setLocalDescription(),Zx?.sendVoiceSignal(e,{sdp:i.localDescription.toJSON()}))}else n.candidate&&await i.addIceCandidate(n.candidate).catch(e=>{if(!r.ignoring)throw e})}catch(e){console.warn(`[Voice]`,e.message)}}var dS=()=>eS&&(iS?!nS:tS);function fS(){Qx&&(Qx.enabled=dS())}async function pS(){let e=Zx,t;try{t=await navigator.mediaDevices.getUserMedia(Gx)}catch(e){return aS(e?.name===`NotFoundError`?`NO MICROPHONE FOUND`:`MICROPHONE IS BLOCKED`),!1}return[Qx]=t.getAudioTracks(),Zx===e?(Qx.enabled=!1,Qx.addEventListener(`ended`,()=>mS.leave()),eS=!0,Zx.sendVoiceJoin(),!0):(mS.leave(),!1)}var mS={start(e,t){this.stop(),e?.room&&navigator.mediaDevices?.getUserMedia&&globalThis.RTCPeerConnection&&(Zx=e,aS=t,oS=[e.room.onMessage(`voice_peers`,({peers:e,iceServers:t,direct:n})=>{if(eS){Xx={iceServers:t,iceTransportPolicy:`relay`},aS(`VOICE ON`);for(let{id:t,name:n}of e)lS(cS(t,n))}}),e.room.onMessage(`voice_off`,()=>{this.leave(),aS(`VOICE CHAT IS NOT AVAILABLE RIGHT NOW`)}),e.room.onMessage(`voice_signal`,uS),e.room.onMessage(`voice_left`,({id:e})=>sS(e))])},async talk(e){if(tS=e,!Zx)e&&aS(`VOICE CHAT WORKS IN PRIVATE TEAM GAMES`);else{if(eS)e&&iS&&(nS=!nS);else{if(!e||$x)return;nS=!1,$x=pS(),await $x,$x=null}fS()}},release(){tS=!1,fS()},leave(){eS&&Zx?.sendVoiceLeave(),eS=tS=!1,Qx?.stop(),Qx=Xx=null;for(let e of[...Jx.keys()])sS(e)},stop(){this.leave(),oS.forEach(e=>e?.()),oS=[],Yx.clear(),Zx=null},configure({volume:e,openMic:t}){rS=Math.max(0,Math.min(1,e));for(let e of Jx.values())e.audio.volume=rS;t!==iS&&(iS=t,nS=!1),fS()},mute(e,t){t?Yx.add(e):Yx.delete(e);let n=Jx.get(e);n&&(n.audio.muted=t)},isMuted:e=>Yx.has(e),get available(){return!!Zx},get isOn(){return eS},get isTalking(){return dS()},get teammates(){let e=performance.now();return[...Jx].map(([t,n])=>((n.pc.getReceivers()[0]?.getSynchronizationSources?.()[0]?.audioLevel??0)>Kx&&(n.heardAt=e),{id:t,name:n.name,muted:Yx.has(t),connected:n.pc.connectionState===`connected`,talking:n.heardAt>0&&e-n.heardAt<qx}))}},hS=`moonrangers_settings_full`,gS={quality:`auto`,renderScale:1,fov:90,masterVolume:1,sfxVolume:.7,musicVolume:.38,announcerVolume:.8,voiceVolume:1,voiceMode:`hold`,mouseSensitivity:1,invertY:!1,touchSensitivity:1,padSensitivity:1,padDeadZone:.12,padVibration:!0,aimAssist:!0,colorblindMode:`none`,subtitles:!1,reducedMotion:!1,streamerMode:!1},_S=null,vS=!1,yS={...gS},bS=null,xS=null;function SS(){try{let e=localStorage.getItem(hS),t=JSON.parse(e??`{}`);if(e===null){let e=e=>{let t=localStorage.getItem(e);return t===null?void 0:Math.max(0,Math.min(1,parseInt(t,10)/100))};for(let[n,r]of[[`vol_music`,`musicVolume`],[`vol_sfx`,`sfxVolume`],[`vol_announcer`,`announcerVolume`]]){let i=e(n);i!==void 0&&Number.isFinite(i)&&(t[r]=i)}}yS={...gS,...t},delete yS.motionBlur}catch{yS={...gS}}}function CS(){localStorage.setItem(hS,JSON.stringify(yS))}function wS(e){let t={none:``,deuteranopia:`url(#deuteranopia-filter)`,protanopia:`url(#protanopia-filter)`};if(document.body.style.filter=t[e]??``,!document.getElementById(`colorblind-svg`)&&e!==`none`){let e=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);e.id=`colorblind-svg`,e.setAttribute(`style`,`position:absolute;width:0;height:0`),e.innerHTML=`
      <defs>
        <filter id="deuteranopia-filter">
          <feColorMatrix type="matrix" values="
            0.625 0.375 0     0 0
            0.7   0.3   0     0 0
            0     0.3   0.7   0 0
            0     0     0     1 0"/>
        </filter>
        <filter id="protanopia-filter">
          <feColorMatrix type="matrix" values="
            0.567 0.433 0     0 0
            0.558 0.442 0     0 0
            0     0.242 0.758 0 0
            0     0     0     1 0"/>
        </filter>
      </defs>`,document.body.insertBefore(e,document.body.firstChild)}}function TS(e,t){return`<div style="display:flex;justify-content:space-between;align-items:center;
    margin-bottom:12px;gap:12px">
    <span style="font:400 12px sans-serif;color:#aaa;flex:1">${e}</span>
    <div style="flex:0 0 auto">${t}</div>
  </div>`}function ES(e,t,n,r,i,a=1){return`<div style="display:flex;align-items:center;gap:6px">
    <input type="range" id="${e}" min="${t}" max="${n}" step="${r}" value="${i}"
      style="width:120px;accent-color:#7eb8ff">
    <span id="${e}-val" style="font:500 11px sans-serif;color:#7eb8ff;min-width:32px">
      ${Number(i).toFixed(a)}
    </span>
  </div>`}function DS(e,t){return`<input type="checkbox" id="${e}" ${t?`checked`:``}
    style="width:16px;height:16px;accent-color:#7eb8ff">`}function OS(e,t,n){return`<select id="${e}" style="background:#1a1a2e;color:#fff;border:1px solid #444;
    border-radius:5px;padding:3px 6px;font:12px sans-serif">${t.map(([e,t])=>`<option value="${e}" ${e===n?`selected`:``}>${t}</option>`).join(``)}</select>`}function kS(){let e=yS,t=TS(`Aim Assist`,DS(`s-aimassist`,e.aimAssist));return za.touch?TS(`Touch Sensitivity`,ES(`s-touchsens`,.3,3,.1,e.touchSensitivity))+t:za.pad?TS(`Stick Sensitivity`,ES(`s-padsens`,.3,3,.1,e.padSensitivity))+TS(`Stick Dead Zone`,ES(`s-paddead`,.05,.35,.01,e.padDeadZone,2))+TS(`Vibration`,DS(`s-padvib`,e.padVibration))+t:TS(`Mouse Sensitivity`,ES(`s-sensitivity`,.1,5,.1,e.mouseSensitivity))}var AS=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),jS=(e,t)=>`<button ${e} style="padding:5px 12px;border-radius:6px;border:1px solid #444;
  background:transparent;color:#7eb8ff;font:500 12px sans-serif;cursor:pointer">${t}</button>`;function MS(){return mS.isOn?TS(`Voice chat is on`,jS(`id="s-voiceoff"`,`Turn off`))+mS.teammates.map(e=>TS(AS(e.name),jS(`data-mute="${AS(e.id)}"`,e.muted?`Unmute`:`Mute`))).join(``):``}function NS(e){let t=yS;switch(e){case`graphics`:return`
        ${TS(`Quality`,OS(`s-quality`,[[`auto`,`Automatic`],[`low`,`Low (fastest)`],[`medium`,`Medium`],[`high`,`High`]],t.quality))}
        ${TS(`Render Scale`,ES(`s-renderscale`,.5,2,.1,t.renderScale))}
        ${TS(`Field of View`,ES(`s-fov`,60,120,1,t.fov,0))}
      `;case`audio`:return`
        ${TS(`Master Volume`,ES(`s-mastervol`,0,1,.05,t.masterVolume))}
        ${TS(`SFX Volume`,ES(`s-sfxvol`,0,1,.05,t.sfxVolume))}
        ${TS(`Music Volume`,ES(`s-musicvol`,0,1,.05,t.musicVolume))}
        ${TS(`Announcer Volume`,ES(`s-announcervol`,0,1,.05,t.announcerVolume))}
        ${TS(`Voice Chat Volume`,ES(`s-voicevol`,0,1,.05,t.voiceVolume))}
        ${TS(`Microphone`,OS(`s-voicemode`,[[`hold`,`Hold ${za.touch?`the button`:za.label(`voice`)} to talk`],[`open`,`Always on`]],t.voiceMode))}
        ${MS()}
      `;case`controls`:return`
        ${kS()}
        ${TS(`Invert Y Axis`,DS(`s-inverty`,t.invertY))}
      `;case`accessibility`:return`
        ${TS(`Colorblind Mode`,OS(`s-colorblind`,[[`none`,`None`],[`deuteranopia`,`Deuteranopia (Green-Blind)`],[`protanopia`,`Protanopia (Red-Blind)`]],t.colorblindMode))}
        ${TS(`Subtitles`,DS(`s-subtitles`,t.subtitles))}
        ${TS(`Reduce Motion`,DS(`s-reducedmotion`,t.reducedMotion))}
        ${TS(`Streamer Mode`,DS(`s-streamer`,t.streamerMode))}
      `;default:return``}}function PS(e,t,n=1){let r=document.getElementById(e);r&&r.addEventListener(`input`,()=>{yS[t]=parseFloat(r.value);let i=document.getElementById(e+`-val`);i&&(i.textContent=Number(r.value).toFixed(n))})}function FS(e,t){let n=document.getElementById(e);n&&n.addEventListener(`change`,()=>{yS[t]=n.checked})}function IS(e,t){let n=document.getElementById(e);n&&n.addEventListener(`change`,()=>{yS[t]=n.value})}function LS(e=`graphics`){let t=[`graphics`,`audio`,`controls`,`accessibility`].map(t=>{let n=t===e;return`<button data-tab="${t}" aria-pressed="${n}" style="padding:6px 14px;border-radius:6px;border:none;cursor:pointer;
      background:${n?`#7eb8ff22`:`transparent`};color:${n?`#7eb8ff`:`#888`};
      font:${n?`700`:`500`} 12px sans-serif;transition:all 0.15s">
      ${t.charAt(0).toUpperCase()+t.slice(1)}</button>`}).join(``);_S.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <span style="font:700 15px sans-serif;color:#fff">Settings</span>
      <button id="fs-close" style="background:none;border:none;color:#888;font:700 18px sans-serif;
        cursor:pointer;line-height:1;padding:8px 12px" aria-label="Close">×</button>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:16px;border-bottom:1px solid #222;padding-bottom:10px">
      ${t}
    </div>
    <div id="fs-content">
      ${NS(e)}
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">
      <button id="fs-reset" style="padding:7px 16px;border-radius:7px;border:1px solid #444;
        background:transparent;color:#888;font:500 12px sans-serif;cursor:pointer">Reset</button>
      <button id="fs-apply" style="padding:7px 16px;border-radius:7px;border:none;
        background:#7eb8ff;color:#0a0a12;font:700 12px sans-serif;cursor:pointer">Apply</button>
    </div>
  `,_S.querySelectorAll(`[data-tab]`).forEach(e=>{e.addEventListener(`click`,()=>LS(e.dataset.tab))}),document.getElementById(`fs-close`)?.addEventListener(`click`,()=>RS.close()),document.getElementById(`fs-reset`)?.addEventListener(`click`,()=>{yS={...gS},LS(e)}),document.getElementById(`fs-apply`)?.addEventListener(`click`,()=>{CS(),wS(yS.colorblindMode),bS?.(yS),RS.close()}),PS(`s-renderscale`,`renderScale`),PS(`s-fov`,`fov`,0),PS(`s-mastervol`,`masterVolume`),PS(`s-sfxvol`,`sfxVolume`),PS(`s-musicvol`,`musicVolume`),PS(`s-announcervol`,`announcerVolume`),PS(`s-voicevol`,`voiceVolume`),IS(`s-voicemode`,`voiceMode`),document.getElementById(`s-voiceoff`)?.addEventListener(`click`,()=>{mS.leave(),LS(e)}),_S.querySelectorAll(`[data-mute]`).forEach(e=>e.addEventListener(`click`,()=>{let t=!mS.isMuted(e.dataset.mute);mS.mute(e.dataset.mute,t),e.textContent=t?`Unmute`:`Mute`})),PS(`s-sensitivity`,`mouseSensitivity`),FS(`s-inverty`,`invertY`),IS(`s-quality`,`quality`),PS(`s-touchsens`,`touchSensitivity`),PS(`s-padsens`,`padSensitivity`),PS(`s-paddead`,`padDeadZone`,2),FS(`s-padvib`,`padVibration`),FS(`s-aimassist`,`aimAssist`),IS(`s-colorblind`,`colorblindMode`),FS(`s-subtitles`,`subtitles`),FS(`s-reducedmotion`,`reducedMotion`),FS(`s-streamer`,`streamerMode`)}var RS={get settings(){return{...yS}},init(e){SS(),wS(yS.colorblindMode),bS=e??null,bS?.(yS),_S=document.createElement(`div`),_S.id=`full-settings-panel`,_S.style.cssText=`
      display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      width:min(380px,94vw);max-height:94vh;overflow-y:auto;box-sizing:border-box;background:rgba(10,10,18,0.97);border:1px solid #333;
      border-radius:14px;padding:20px;z-index:980;
      box-shadow:0 8px 32px rgba(0,0,0,0.8);backdrop-filter:blur(8px);
    `,document.body.appendChild(_S)},open(e=`graphics`,t){_S&&(xS=t??null,LS(e),_S.style.display=`block`,vS=!0)},close(){if(!_S)return;_S.style.display=`none`,vS=!1;let e=xS;xS=null,e?.()},toggle(){vS?this.close():this.open()},get isOpen(){return vS}},zS=52,BS=1.35,VS=.0044,HS=e=>`<svg viewBox="0 0 24 24" aria-hidden="true">${e}</svg>`,US={fire:HS(`<circle cx="12" cy="12" r="7"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"/>`),aim:HS(`<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>`),jump:HS(`<path d="M5 13l7-7 7 7M5 20l7-7 7 7"/>`),climb:HS(`<path d="M3 21h8v-9h10M7 9l4-5 4 5M11 4v6"/>`),crouch:HS(`<path d="M5 5l7 7 7-7M5 12l7 7 7-7"/>`),reload:HS(`<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>`),weapon:HS(`<path d="M3 9h15l3-2M3 9v4h4l1 5h3l-1-5h8V9M16 5l3-3"/>`),killstreak:HS(`<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.300l7-.8z"/>`),pause:HS(`<path d="M8 5v14M16 5v14"/>`),scoreboard:HS(`<path d="M4 6h16M4 12h16M4 18h10"/>`),mic:HS(`<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>`)},WS=`
#touch { display: none; position: fixed; inset: 0; z-index: 20; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
  --l: env(safe-area-inset-left, 0px); --r: env(safe-area-inset-right, 0px); --b: env(safe-area-inset-bottom, 0px); --t: env(safe-area-inset-top, 0px); }
body[data-input="touch"] #touch.on { display: block; }
.tc { position: absolute; display: grid; place-items: center; width: var(--s); height: var(--s); border-radius: 50%; color: #fff;
  background: rgba(8,16,38,0.42); border: 1.5px solid rgba(190,215,255,0.5); font: 700 9px 'Orbitron', monospace; }
.tc svg { width: 50%; height: 50%; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 1px 2px #000); }
.tc.held, .tc.on { background: rgba(102,221,255,0.4); border-color: #9beaff; }
.tc[hidden] { display: none; }
.tc-skill { font-size: 7.5px; padding: 0 2px; text-align: center; line-height: 1.15; white-space: pre-line;
  background: conic-gradient(rgba(102,221,255,0.42) calc(var(--p, 0) * 360deg), rgba(8,16,38,0.5) 0); }
.tc-skill.ult { background: conic-gradient(rgba(255,204,68,0.45) calc(var(--p, 0) * 360deg), rgba(8,16,38,0.5) 0); }
.tc-skill.ready { border-color: #9beaff; box-shadow: 0 0 12px -2px #66ddff; }
.tc-skill.ult.ready { border-color: #ffcc44; box-shadow: 0 0 14px -1px #ffcc44; }
.tc-fire { background: rgba(255,90,50,0.34); border-color: rgba(255,170,140,0.8); }
.tc-fire.held { background: rgba(255,120,70,0.7); border-color: #fff; }
#tc-base { position: absolute; width: 104px; height: 104px; margin: -52px; border-radius: 50%; border: 1.5px solid rgba(190,215,255,0.4); background: rgba(8,16,38,0.28); opacity: 0.55; pointer-events: none; }
#tc-base.on { opacity: 1; }
#tc-base.sprint { border-color: #ffcc44; }
#tc-knob { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px; border-radius: 50%; background: rgba(220,235,255,0.55); }

#turn-phone { display: none; position: fixed; inset: 0; z-index: 35; background: #050a1a; color: #eaf1ff; text-align: center; font: 700 17px/1.6 'Orbitron', monospace; }
#turn-phone svg { width: 74px; height: 74px; fill: none; stroke: #66ddff; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
@media (orientation: portrait) { body[data-input="touch"].in-match #turn-phone { display: grid; place-content: center; justify-items: center; gap: 18px; padding: 30px; } }
`,GS=[[`fire`,78,`right`,86,66],[`fire2`,58,`left`,26,196],[`aim`,56,`right`,20,150],[`jump`,56,`right`,14,82],[`crouch`,52,`right`,24,18],[`reload`,46,`right`,172,24],[`weapon`,46,`right`,226,24],[`ability`,54,`right`,178,84],[`ultimate`,54,`right`,150,150],[`trait`,48,`right`,90,158],[`killstreak`,44,`right`,244,86]],KS=class{constructor(e,t){this.player=e,this.actions=t,this.sensitivity=1,this.slow=1,this.steering=!1,this._touches=new Map,this._stickAt=null,this._el=this._build(),e.onReleaseAll=()=>this._drop()}show(e){this._el.classList.toggle(`on`,e),e||this._drop()}_build(){let e=document.createElement(`style`);e.textContent=WS,document.head.append(e);let t=document.createElement(`div`);t.id=`touch`,t.setAttribute(`aria-hidden`,`true`),t.innerHTML=`<div id="tc-base"><div id="tc-knob"></div></div>`,this.btn={};let n=(e,n,r,i)=>{let a=document.createElement(`div`);a.className=`tc ${n}`,a.dataset.act=e,a.style.cssText=r,a.innerHTML=i,t.append(a),this.btn[e]=a};for(let[e,t,r,i,a]of GS){let o=e===`ability`||e===`ultimate`||e===`trait`;n(e,o?`tc-skill${e===`ultimate`?` ult`:``}`:e.startsWith(`fire`)?`tc-fire`:``,`--s:${t}px;${r}:calc(${i}px + var(--${r[0]}));bottom:calc(${a}px + var(--b))`,o?``:US[e.replace(`2`,``)])}for(let[e,t]of[`pause`,`scoreboard`,`mic`].entries())n(t,``,`--s:40px;right:calc(${12+e*48}px + var(--r));top:calc(8px + var(--t))`,US[t]);this.btn.mic.hidden=this.btn.killstreak.hidden=this.btn.trait.hidden=!0,document.body.append(t);let r=document.createElement(`div`);r.id=`turn-phone`,r.innerHTML=`${HS(`<rect x="3" y="7.5" width="18" height="9.5" rx="1.8"/><path d="M8 3.500a9 9 0 0 1 8 0M16 3.500l-.4-2.300M16 3.500l-2.2.7"/>`)}<div>Turn your phone sideways to play</div>`,document.body.append(r),this._base=t.querySelector(`#tc-base`),this._knob=t.querySelector(`#tc-knob`);let i=(e,n)=>t.addEventListener(e,e=>{e.preventDefault();for(let t of e.changedTouches)n.call(this,t)},{passive:!1});return i(`touchstart`,this._start),i(`touchmove`,this._move),i(`touchend`,this._end),i(`touchcancel`,this._end),this._restStick(),t}_restStick(){Object.assign(this._base.style,{left:`calc(104px + var(--l))`,top:`calc(100% - 100px - var(--b))`}),this._base.classList.remove(`on`,`sprint`),this._knob.style.transform=``}_start(e){let t=e.target.closest?.(`[data-act]`)?.dataset.act,n={act:t,x:e.clientX,y:e.clientY};if(this._touches.set(e.identifier,n),t)return this._press(t);e.clientX<innerWidth*.42&&!this._stickAt&&(n.stick=!0,this._stickAt={x:e.clientX,y:e.clientY},Object.assign(this._base.style,{left:`${e.clientX}px`,top:`${e.clientY}px`}),this._base.classList.add(`on`))}_press(e){let t=this.player;switch(this.btn[e].classList.add(`held`),e){case`fire`:case`fire2`:t._firing=t.locked;break;case`aim`:t.isADS=t.canAct&&!t.isADS,t.isADS&&(t.stickSprint=!1);break;case`jump`:t.jump();break;case`crouch`:t.toggleCrouch();break;case`ability`:t.ability();break;case`ultimate`:t.ultimate();break;case`reload`:t.reload();break;case`scoreboard`:this.actions.scoreboard(!0);break;case`mic`:this.actions.voice(!0);break;case`pause`:break;default:this.actions[e]?.()}}_move(e){let t=this._touches.get(e.identifier);if(!t)return;if(t.stick){let t=(e.clientX-this._stickAt.x)/zS,n=(e.clientY-this._stickAt.y)/zS,r=Math.hypot(t,n),i=this.player;r>BS&&n<-.8*Math.abs(t)&&(i.stickSprint=!0,i.crouchOn=!1),r>1&&(t/=r,n/=r);let a=r<.12;i.stick.x=a?0:t,i.stick.z=a?0:n,this._knob.style.transform=`translate(${t*zS}px, ${n*zS}px)`,this._base.classList.toggle(`sprint`,i.stickSprint);return}let n=e.clientX-t.x,r=e.clientY-t.y,i=this.player;if(t.x=e.clientX,t.y=e.clientY,!i.canAct||t.act===`pause`||t.act===`scoreboard`)return;let a=VS*this.sensitivity*this.slow*i.aimZoom;t.moved=performance.now(),i.look(-n*a,(i.invertY?r:-r)*a)}_end(e){let t=this._touches.get(e.identifier);if(t){if(this._touches.delete(e.identifier),t.stick)return this._dropStick();t.act&&([...this._touches.values()].some(e=>e.act===t.act)||this.btn[t.act].classList.remove(`held`),t.act.startsWith(`fire`)&&(this.player._firing=[...this._touches.values()].some(e=>e.act?.startsWith(`fire`))),t.act===`scoreboard`&&this.actions.scoreboard(!1),t.act===`mic`&&this.actions.voice(!1),t.act===`pause`&&this.actions.pause())}}_dropStick(){this._stickAt=null;let e=this.player;e.stick.x=e.stick.z=0,e.stickSprint=!1,this._restStick()}_drop(){if(this._el){this._touches.clear(),this._dropStick();for(let e of Object.values(this.btn))e.classList.remove(`held`)}}update(e){if(!za.touch){this.steering=!1;return}let t=performance.now(),n=this.player;this.steering=!!this._stickAt||[...this._touches.values()].some(e=>t-(e.moved??-1e9)<150);for(let t of[`ability`,`ultimate`,`trait`]){let n=this.btn[t],r=e[t];if(n.hidden!==!r&&(n.hidden=!r),!r)continue;let i=r.name.replace(/ /g,`
`);n.textContent!==i&&(n.textContent=i),n.style.setProperty(`--p`,r.share.toFixed(2)),n.classList.toggle(`ready`,r.share>=1)}this.btn.killstreak.hidden=!e.killstreak,this.btn.aim.classList.toggle(`on`,n.isADS),this.btn.crouch.classList.toggle(`on`,n.crouchOn),e.voice!==void 0&&(this.btn.mic.hidden=!e.voice,this.btn.mic.classList.toggle(`on`,e.voice===`talking`)),this._climb!==e.canClimb&&(this._climb=e.canClimb,this.btn.jump.innerHTML=e.canClimb?US.climb:US.jump)}},qS=`button, select, input[type="range"], input[type="checkbox"], [role="button"], [role="tab"]`,JS=[],YS=null,XS=null,ZS=0,QS=``,$S=document.createElement(`style`);$S.textContent=`body[data-input="pad"] .pad-focus { outline: 3px solid #ffcc44 !important; outline-offset: 2px !important; }`,document.head.append($S);var eC=e=>!e.disabled&&e.getClientRects().length>0&&getComputedStyle(e).visibility!==`hidden`,tC=()=>{document.querySelectorAll(`.pad-focus`).forEach(e=>e.classList.remove(`pad-focus`))};function nC(e){tC(),YS=e,e&&(e.classList.add(`pad-focus`),e.focus({preventScroll:!0}),e.scrollIntoView({block:`nearest`,inline:`nearest`}))}var rC=e=>e.id||e.closest(`[data-item]`)?.dataset.item||Object.values(e.dataset).join()||e.textContent.trim();function iC(e,t,n){let r=YS.getBoundingClientRect(),i=r.left+r.width/2,a=r.top+r.height/2,o=null,s=1/0;for(let c of e){if(c===YS)continue;let e=c.getBoundingClientRect(),l=e.left+e.width/2-i,u=e.top+e.height/2-a,d=t?t>0?e.left-r.right:r.left-e.right:n>0?e.top-r.bottom:r.top-e.bottom;if(d<-4||l*t+u*n<=0)continue;let f=t?Math.max(0,e.top-r.bottom,r.top-e.bottom):Math.max(0,e.left-r.right,r.left-e.right),p=Math.max(0,d)+f*2.5+Math.abs(t?u:l)*.15;p<s&&(s=p,o=c)}o&&nC(o)}function aC(e,t){return e.type===`range`?(e.value=Number(e.value)+t*Math.max(Number(e.step)||1,(e.max-e.min)/20),e.dispatchEvent(new Event(`input`,{bubbles:!0})),!0):e.tagName===`SELECT`&&(e.selectedIndex=Math.max(0,Math.min(e.options.length-1,e.selectedIndex+t)),e.dispatchEvent(new Event(`change`,{bubbles:!0})),!0)}var oC={add(e){JS.push(e)},update(e,{x:t,y:n,ok:r,back:i,start:a,tab:o,scroll:s}){let c=JS.find(e=>{let t=e.el();return t&&t.getClientRects().length>0});if(!c){XS=null;return}let l=c.el(),u=[...l.querySelectorAll(qS)].filter(eC);if(l!==XS&&(XS=l,YS=null),!YS?.isConnected||!eC(YS)||!l.contains(YS)){let e=YS&&rC(YS);nC(e&&u.find(t=>rC(t)===e)||c.first&&l.querySelector(c.first)||u[0]||null)}else YS.classList.contains(`pad-focus`)||nC(YS);if(a&&c.start)return c.start();if(i)return c.back?.();if(o&&c.tabs){let e=[...l.querySelectorAll(c.tabs)].filter(eC),t=e[e.findIndex(e=>e.matches(`.active, .selected, [aria-pressed="true"], [aria-selected="true"]`))+o];t&&(t.click(),YS=null);return}if(r&&YS){YS.click();return}if(Math.abs(s)>.2){let t=YS;for(;t&&t!==document.body&&t.scrollHeight<=t.clientHeight+1;)t=t.parentElement;t&&t!==document.body&&(t.scrollTop+=s*900*e)}let d=`${t},${n}`;if(d===`0,0`)QS=``,ZS=0;else{if(d===QS){if(ZS-=e,ZS>0)return;ZS=.11}else QS=d,ZS=.36;YS&&(t&&aC(YS,t)||(t?iC(u,t,0):iC(u,0,n)))}}},sC={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,VIEW:8,MENU:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15},cC=3.6,lC=2.3,uC=.45,dC=.35;function fC(e,t,n){let r=Math.hypot(e,t);if(r<=n)return{x:0,y:0,push:0};let i=Math.min(1,(r-n)/(.97-n));return{x:e/r*i,y:t/r*i,push:i}}var pC=class{constructor(e,t){this.player=e,this.actions=t,this.sensitivity=1,this.deadZone=.12,this.vibration=!0,this.slow=1,this.steering=!1,this._was=[],this._hold=0,this._lastL3=0,this._last=performance.now(),addEventListener(`gamepaddisconnected`,()=>{za.pad&&this.player.locked&&!this._find()&&this.player.pause()});let n=()=>{requestAnimationFrame(n),this._poll()};requestAnimationFrame(n)}_find(){let e=[...navigator.getGamepads?.()??[]].filter(e=>e?.connected&&e.buttons.length>=12&&e.axes.length>=4);return e.find(e=>e.index===this._index)??e[0]??null}rumble(e,t,n){this.vibration&&za.pad&&this._pad?.vibrationActuator?.playEffect?.(`dual-rumble`,{strongMagnitude:e,weakMagnitude:t,duration:n})?.catch?.(()=>{})}_poll(){let e=performance.now(),t=Math.min(.05,(e-this._last)/1e3);this._last=e;let n=this._pad=this._find();if(!n){this._was=[],this.steering=!1;return}let r=n.buttons.map((e,t)=>t===sC.LT||t===sC.RT?e.value>dC||e.pressed&&e.value===0:e.pressed),i=fC(n.axes[0],n.axes[1],Math.max(.15,this.deadZone)),a=fC(n.axes[2],n.axes[3],this.deadZone);this._index!==n.index&&(this._index=n.index,this._was=r);let o=this._was,s=e=>r[e]&&!o[e],c=e=>!r[e]&&o[e];if(this._was=r,!za.pad){if(!r.some((e,t)=>e&&!o[t])&&i.push<.4&&a.push<.4){this.steering=!1;return}za.setPadStyle(/054c|playstation|dualsense|dualshock|wireless controller/i.test(n.id)&&!/xbox|045e/i.test(n.id)?`ps`:`xbox`),za.setMode(`pad`)}let l=this.player;if(!l.locked){this.steering=!1,this._wasPlaying=!1,c(sC.DOWN)&&this.actions.voice(!1),oC.update(t,{x:+!!r[sC.RIGHT]-!!r[sC.LEFT]||(i.push>.6&&Math.abs(i.x)>Math.abs(i.y)?Math.sign(i.x):0),y:+!!r[sC.DOWN]-!!r[sC.UP]||(i.push>.6&&Math.abs(i.y)>=Math.abs(i.x)?Math.sign(i.y):0),ok:s(sC.A),back:s(sC.B),start:s(sC.MENU),tab:+!!s(sC.RB)-!!s(sC.LB),scroll:a.y});return}this._wasPlaying||(this._wasPlaying=!0,this._ignore=r.slice()),this._ignore=this._ignore.map((e,t)=>e&&r[t]);let u=e=>r[e]&&!this._ignore[e],d=e=>s(e)&&!this._ignore[e];if(d(sC.MENU))this.actions.pause();else if(l.stick.x=i.x,l.stick.z=i.y,d(sC.L3)&&(e-this._lastL3<350&&l.tacticalSprint(),this._lastL3=e,l.stickSprint=!0,l.crouchOn=!1),l._firing=u(sC.RT)&&!l.dead,l.isADS=u(sC.LT),d(sC.A)&&l.jump(),d(sC.B)&&l.toggleCrouch(),d(sC.X)&&l.reload(),d(sC.Y)&&this.actions.weapon(),d(sC.LB)&&l.ability(),d(sC.RB)&&l.ultimate(),d(sC.R3)&&this.actions.knife(),d(sC.UP)&&this.actions.killstreak(),d(sC.LEFT)&&this.actions.trait(),d(sC.RIGHT)&&this.actions.ping(),d(sC.DOWN)&&this.actions.voice(!0),c(sC.DOWN)&&this.actions.voice(!1),d(sC.VIEW)&&this.actions.scoreboard(!0),c(sC.VIEW)&&this.actions.scoreboard(!1),this.steering=i.push>0||a.push>0,this._hold=a.push>.97?this._hold+t:0,a.push>0&&l.canAct){let e=a.push**.7,n=1+uC*Math.min(1,Math.max(0,this._hold-.12)/.3)*+!l.isADS,r=this.sensitivity*this.slow*l.aimZoom*(l.isADS?.75:1)*e*t;l.look(-a.x*r*cC*n,(l.invertY?a.y:-a.y)*r*lC)}}},mC=45,hC=.75,gC=1,_C=.5,vC=.35,yC=new Lt;yC.layers.set(1);var bC=new R,xC=new R,SC=e=>Math.atan2(Math.sin(e),Math.cos(e)),CC=class{constructor(e){this.player=e,this.enabled=!0,this.slow=1,this._target=null,this._yaw=0,this._pitch=0,this._look=0}update(e,t,n,r){let i=this.player;if(this.slow=1,!this.enabled||i.dead||!i.locked){this._target=null;return}bC.copy(i.root.position),bC.y+=i.pitchObj.position.y;let a=null,o=1,s=0,c=0;for(let e of t){let t=e.root.position,n=t.x-bC.x,r=t.z-bC.z,l=Math.hypot(n,r);if(l>mC||l<1)continue;let u=Math.atan2(-n,-r),d=Math.atan2(t.y+1.15-bC.y,l),f=Math.abs(SC(u-i.root.rotation.y))/Math.atan(hC/l),p=Math.abs(d-i.pitchObj.rotation.x)/Math.atan(gC/l),m=Math.max(f,p);m<o&&(a=e,o=m,s=u,c=d)}this._look-=e,a&&(a!==this._target||this._look<=0)&&(this._look=.12,xC.copy(a.root.position),xC.y+=1.2,xC.sub(bC),yC.far=xC.length()-.3,yC.set(bC,xC.normalize()),yC.intersectObjects(n,!1).some(e=>e.object.visible)&&(a=null)),a&&(this.slow=_C+.5*o*o,a===this._target&&r&&i.look(SC(s-this._yaw)*vC,(c-this._pitch)*vC*.5)),this._target=a,this._yaw=s,this._pitch=c}},wC=e=>document.getElementById(e),TC=(...e)=>e.filter(Boolean).map(([e,t])=>`${za.label(e)} · ${t}`).join(`  |  `);function EC(){let{mode:e}=za,t=e=>za.label(e);for(let[e,n]of[[`e`,`ability`],[`x`,`trait`],[`q`,`ultimate`]])document.querySelector(`#slot-${e} .abil-key`).textContent=t(n);let n=e===`mouse`?[`WASD · move  |  Mouse · look`,TC([`fire`,`fire`],[`aim`,`aim`],[`reload`,`reload`]),`${TC([`jump`,`jump or climb`],[`sprint`,`sprint (tap twice: tactical)`],[`crouch`,`crouch (while sprinting: slide)`])}`,TC([`ability`,`ability`],[`ultimate`,`ultimate`],[`trait`,`trait`]),`1 · primary  |  2 · pistol  |  3 · knife  |  4 · killstreak`,TC([`voice`,`talk to your team`],[`ping`,`ping`]),TC([`scoreboard`,`scores`],[`skins`,`skins`],[`shop`,`shop`],[`settings`,`settings`])]:e===`pad`?[TC([`fire`,`fire`],[`aim`,`aim`],[`reload`,`reload`]),TC([`jump`,`jump or climb`],[`crouch`,`crouch or slide`],[`sprint`,`sprint`]),TC([`ability`,`ability`],[`ultimate`,`ultimate`],[`trait`,`trait`]),TC([`weapon`,`switch gun`],[`knife`,`knife`],[`killstreak`,`killstreak`]),TC([`scoreboard`,`scores`],[`pause`,`pause`],[`voice`,`talk`])]:[];wC(`controls`).replaceChildren(...n.map(e=>Object.assign(document.createElement(`div`),{textContent:e}))),wC(`climb-hint`).textContent=`${t(`jump`)} · climb`,wC(`sb-hint`).textContent=e===`touch`?``:`Release ${t(`scoreboard`)} to close`,wC(`lock-hint`).textContent=e===`mouse`?`Click anywhere to play`:e===`pad`?`Press ${t(`pause`)} to play`:`Tap anywhere to play`,wC(`rs-settings-btn`).textContent=e===`mouse`?`Settings (P)`:`Settings`}var X=new et;X.background=new B(197384);var DC=new sa({antialias:!1});DC.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),DC.setSize(window.innerWidth,window.innerHeight),DC.shadowMap.enabled=!0,DC.shadowMap.type=1,document.body.appendChild(DC.domElement);var Z=new g(90,window.innerWidth/window.innerHeight,.05,600),OC=new Ag(DC,X,Z);Zl(Jl(DC));var kC=new Mb(DC,OC),AC=!1,jC=null,MC=[],NC=[],PC=null,FC=[],IC=document.getElementById(`lock-overlay`),LC=document.getElementById(`damage-vignette`),RC=document.getElementById(`callout-label`),zC=document.getElementById(`match-timer`),Q=new Fl(Z,IC),BC=new ib(Z);Q.gunFeel=BC,BC.onReloadStart=e=>{e?J.reload():J.reloadEnergy()},X.add(Q.root);var $=new Ch,VC=()=>$.getLocalPlayer()?.team??0,HC=null,UC=[`rifleman`,`sniper`,`cqb`,`tank`,`healer`];Ll(e=>e.team===VC());var WC=document.getElementById(`ammo`),GC=document.getElementById(`reload-bar`),KC=document.getElementById(`hit-marker`),qC=document.getElementById(`crosshair`),JC=document.getElementById(`score-a`),YC=document.getElementById(`score-b`),XC=document.getElementById(`kill-feed`),ZC=document.getElementById(`weapon-name`),QC=document.getElementById(`spin-bar-wrap`),$C=document.getElementById(`spin-bar`),ew=document.getElementById(`voice-hud`),tw=0;function nw(){let e=mS.isTalking?[`You`]:[];for(let t of mS.teammates)t.talking&&!t.muted&&e.push(t.name);e.join()!==ew.dataset.names&&(ew.dataset.names=e.join(),ew.replaceChildren(...e.map(e=>Object.assign(document.createElement(`div`),{textContent:e}))))}var rw=document.getElementById(`climb-hint`),iw=document.getElementById(`abil-e-name`),aw=document.getElementById(`abil-e-bar`),ow=document.getElementById(`abil-q-name`),sw=document.getElementById(`abil-q-bar`),cw=document.getElementById(`ult-ready-label`),lw=document.getElementById(`slot-e`),uw=document.getElementById(`slot-q`),dw=document.getElementById(`overshield-bar`),fw=document.getElementById(`scope-overlay`),pw=0,mw=10,hw=0,gw=5,_w=`rifleman`,vw=`ranger_rifle`,yw=`primary`,bw={eclipse_rifle:`Eclipse Rifle`,ranger_rifle:`Ranger Rifle`,meteor_minigun:`Meteor Minigun`,moon_sniper:`Moon Sniper`,moon_shotgun:`Moon Shotgun`,star_gun:`Star Gun`,moon_rifle:`Moon Rifle`,crater_maker:`Crater Maker`,moon_pistol:`Moon Pistol`,lifeline_carbine:`Lifeline Carbine`,nebula_beam:`Nebula Beam`,void_cannon:`Void Cannon`,space_knife:`Space Knife`},xw={ranger_rifle:Pu,eclipse_rifle:Ku,meteor_minigun:vd,moon_sniper:xd,moon_shotgun:wd,star_gun:Dd,moon_rifle:Ad,crater_maker:Fd,moon_pistol:Rd,lifeline_carbine:Gd,nebula_beam:Jd,void_cannon:$d,space_knife:af},Sw=e=>e===`meteor_minigun`||e===`void_cannon`;function Cw(e,t,n,r,i){let a=new(xw[e]??Pu)(t,n,r,i);return a.view?.model.applySkin(Y.skin(e)),a}var ww=[],Tw=new I_(X,5),Ew=0,Dw=0,Ow=0,kw=0,Aw=!1,jw=!1,Mw=!1;Q.onClimb=()=>{kw=.3,ky.kick(-.03,0,.03),J.climb()},Q.onLook=e=>{Ew-=e*.125};function Nw(){let e=Q.weapon?.view;if(!e)return;let t=Gy(Q.weapon);e.model.setAttachments(Uy.equipped(t)),e.muzzle.position.x=e.model.muzzleX,e.model.setMastered(Uy.level(t)>=10)}function Pw(e){Dw+=(Ew-Dw)*Math.min(e*9,1),Ew*=.008**e,Q.pitchObj.rotation.z=-Math.max(-.075,Math.min(.075,Dw)),kw+=(0-kw)*Math.min(e*11,1),Z.position.z=kw;let t=Math.hypot(Q.velocity.x,Q.velocity.z);Q.onGround&&t>.8?(Ow+=e*8.5,Z.position.y=Math.sin(Ow)*.008):Z.position.y+=(0-Z.position.y)*Math.min(e*10,1);let n=Q.weapon?.view;if(n){let r=Q.weapon;n.ready||(n.ready=!0,Nw()),kw=0,n.update(e,{ads:BC.adsProgress,ammo:r.ammo,mag:r.magSize,reloading:r.reloading,reload:r.reloadProgress,tactical:r._gfTactical,sprinting:Q.isSprinting,speed:t,onGround:Q.onGround,yaw:Q.root.rotation.y,firing:Q._firing,spin:r.spinProgress,charge:r.charge,reducedMotion:pT})}let r=Q.weapon?.reloading??!1;if(Aw&&!r&&Q.weapon){let e=new R;Z.getWorldPosition(e);let t=new R;Z.getWorldDirection(t),Fw(e.clone().addScaledVector(t,.65),Q.weapon.energyColor??65518,5,2,.18),J.reloadEnergy()}Aw=r;let i=Gy(Q.weapon)===`MeteorMinigun`&&(Q.weapon._triggerHeld??!1)&&!Q.weapon.reloading;i&&!jw&&J.minigunSpinUp(),jw=i;let a=Gy(Q.weapon)===`MoonSniper`&&Q.isADS;a&&!Mw&&J.sniperCharge(),Mw=a;let o=gE(e),s=Q.dead?0:Q.weapon?.charge??0;J.hum(o?.5:s*.8,o?190:90+s*260)}function Fw(e,t,n,r,i){let a=Tw.grab(t,n,r,e);ww.push({handle:a,intensity:n,age:0,duration:i})}var Iw=60;function Lw(){for(;dT.length>Iw;)dT.shift().onRemove?.()}var Rw={EclipseRifle:{r:.012,len:.34,speed:430,glowDist:3.5,glowInt:5},RangerRifle:{r:.013,len:.42,speed:480,glowDist:3.5,glowInt:5},MoonRifle:{r:.02,len:.52,speed:420,glowDist:4,glowInt:6},StarGun:{r:.008,len:.24,speed:560,glowDist:2.5,glowInt:4},MoonShotgun:{r:.01,len:.26,speed:500,glowDist:2.8,glowInt:4},CraterMaker:{r:.015,len:.36,speed:460,glowDist:3.5,glowInt:6},MeteorMinigun:{r:.014,len:.36,speed:440,glowDist:3.2,glowInt:5},MoonSniper:{r:.007,len:.8,speed:700,glowDist:4,glowInt:7,linger:!0},MoonPistol:{r:.009,len:.28,speed:490,glowDist:3,glowInt:5},LifelineCarbine:{r:.011,len:.36,speed:500,glowDist:3.2,glowInt:5}},zw=new Map,Bw=new Map;function Vw(e,t){return zw.has(e)||zw.set(e,new p(t.r,t.r,t.len,5)),zw.get(e)}function Hw(e){return Bw.has(e)||Bw.set(e,new L({color:e})),Bw.get(e)}function Uw(e,t,n=7){for(let r=0;r<n;r++){let n=new R((Math.random()-.5)*2,(Math.random()-.5)*2,(Math.random()-.5)*2).normalize(),r=.12+Math.random()*.16,i=e.clone().addScaledVector(n,r),a=new mt().setFromPoints([e,i]),o=new bt({color:t}),s=new ut(a,o);X.add(s);let c=.08+Math.random()*.06;dT.push({mesh:s,age:0,maxAge:c,update(){},onRemove(){X.remove(s),a.dispose(),o.dispose()}})}Lw()}var Ww=[];function Gw(e,t){let n=new Mt(.04,.12,8),r=new L({color:t,transparent:!0,opacity:.55,side:2}),i=new z(n,r),a=new R;Z.getWorldPosition(a);let o=e.clone().sub(a).normalize().negate();i.quaternion.setFromUnitVectors(new R(0,0,1),o),i.position.copy(e).addScaledVector(o,-.02),X.add(i);let s={mesh:i,age:0,maxAge:4,update(){let e=4-this.age;e<1&&(r.opacity=e/1*.55)},onRemove(){X.remove(i),n.dispose(),r.dispose()}};for(dT.push(s),Ww.push(s);Ww.length>15;){let e=Ww.shift();e.maxAge=0}}function Kw(e,{muzzle:t=!0}={}){let n=new R;Z.getWorldPosition(n);let r=new R;Z.getWorldDirection(r);let i=Q.weapon?.view,a=i?i.muzzleWorld():n.clone().addScaledVector(r,.5),o=e.point?e.point.clone():n.clone().addScaledVector(r,300),s=o.clone().sub(a),c=s.length()||.001;s.normalize();let l=Gy(Q.weapon)||`RangerRifle`,u=Rw[l]??Rw.RangerRifle,d=Q.weapon?.energyColor??65518,f=Vw(l,u),p=Hw(d),m=new z(f,p);m.position.copy(a),m.quaternion.setFromUnitVectors(new R(0,1,0),s),X.add(m);let h=Tw.grab(d,u.glowInt,u.glowDist,a);t&&Fw(a,d,4,2,.04);let g=l!==`MeteorMinigun`&&l!==`StarGun`;if(e.hit){let t=e.isHeadshot?16768256:d;Fw(o,t,e.isHeadshot?22:l===`MoonSniper`?18:13,4,.22),g&&Uw(o,t),e.dummy||Gw(o,d)}let _=u.speed,v=c/_+.02,y=a.clone(),b=!1;dT.push({mesh:m,age:0,maxAge:v,update(e){let t=Math.min(this.age*_,c);if(y.copy(a).addScaledVector(s,t),m.position.copy(y),h.owns()&&h.light.position.copy(y),!b&&u.linger&&t>=c-_*.05){b=!0;let e=new mt().setFromPoints([a,o]),t=new bt({color:d,transparent:!0,opacity:.55}),n=new ut(e,t);X.add(n);let r=.4;dT.push({mesh:n,age:0,maxAge:r,update(){t.opacity=.55*(1-this.age/r)},onRemove(){X.remove(n),e.dispose(),t.dispose()}}),Lw()}},onRemove(){X.remove(m),h.release()}}),Lw()}function qw(e){let t=new R;Z.getWorldPosition(t);let n=new R;Z.getWorldDirection(n);let r=e.isHeadshot?16768256:65450;if([-.28,0,.28].forEach(e=>{let i=new R().crossVectors(n,new R(0,1,0)).normalize(),a=n.clone().addScaledVector(i,Math.sin(e)).normalize(),o=t.clone().addScaledVector(n,.3),s=[o,o.clone().addScaledVector(a,1.8)],c=new mt().setFromPoints(s),l=new bt({color:r,linewidth:2}),u=new ut(c,l);X.add(u),dT.push({mesh:u,age:0,maxAge:.12,update(){},onRemove(){X.remove(u),c.dispose(),l.dispose()}})}),e.hit&&e.point){let t=e.isHeadshot?16768256:65450,n=e.isHeadshot?18:10;Fw(e.point,t,n,2,.18)}}var Jw=new p(.038,.038,.9,5),Yw=new L({color:16720384});function Xw(e,t,n,r,i=null,a=null){let o=t.clone().sub(e),s=o.length()||.001;if(o.normalize(),!n){let e=new R().crossVectors(o,new R(0,1,0)).normalize(),t=(Math.random()<.5?1:-1)*(.3+Math.random()*.3);o.addScaledVector(e,t),o.y+=(Math.random()-.5)*.12,o.normalize()}$.isPrivate&&a&&$.sendBotShot(a.netId,e,o);let c=new z(Jw,Yw);c.position.copy(e),c.quaternion.setFromUnitVectors(new R(0,1,0),o),X.add(c);let l=Tw.grab(16724736,7,6,e),u=(s+18)/55;if(!n&&PC){let t=PC.trace(e,o,s+18);t&&(u=t.distance/55,setTimeout(()=>PC?.shot(e,t.point,20),u*1e3))}GT?.shot(a,e,e.clone().addScaledVector(o,n?s:u*55),16720384,55,`bot`);let d=!1,f=e.clone();dT.push({mesh:c,age:0,maxAge:u,update(e){if(f.addScaledVector(o,55*e),c.position.copy(f),l.owns()&&l.light.position.copy(f),n&&!d){if(i){let e=i.root.position.clone();e.y+=1.2,f.distanceTo(e)<.9&&(d=!0,$.isPrivate?$.sendBotHit(a.netId,i.netId,r):i.takeDamage(r,!1)&&HC?.recordKill(a,i))}else{let e=cT(Q);if(f.distanceTo(e)<.9){if(d=!0,$.isPrivate){$.sendBotHit(a.netId,$.room.sessionId,r);return}iT=a,Q.killcamTarget=a??null,Q.takeDamage(r,a?.botName??`Enemy`,a?._root?.position?.clone()??f.clone())}}}},onRemove(){X.remove(c),l.release()}})}var Zw=new Map;function Qw(e){let t=Zw.get(e);t&&(Zw.delete(e),$w(t))}function $w(e){X.remove(e.root);let t=new Set(e.getMeshes());for(let e=MC.length-1;e>=0;e--)t.has(MC[e])&&MC.splice(e,1);let n=NC.indexOf(e);n>=0&&NC.splice(n,1)}function eT(){if(!$.room||!jC){for(let e of[...Zw.keys()])Qw(e);return}let e=new Set;for(let t of $.isPrivate?$.getOthers():$.getRemoteHumans()){e.add(t.id);let n=Zw.get(t.id);if(!n){n=new Wc(X,t.x,t.z,t.role,MC),n.setNetDriven(t.id),n.botName=t.name,n.skill=TD,n.team=-1,n.losBlockers=jC.hitObjects;let e=n.takeDamage.bind(n);n.takeDamage=(r,i)=>(!n.alive||Rl(n)||($.sendHit(t.id,rc.scale(r,n._x,n._z)),e(0,i)),!1),n.getMeshes().forEach(e=>MC.push(e)),Zw.set(t.id,n)}NC.includes(n)||NC.push(n),MC.includes(n.body)||n.getMeshes().forEach(e=>MC.push(e)),n.team!==t.team&&(n.team=t.team,n.applyTeamColor(t.team===0?0:1)),n.nav=jC.nav;let r=t.isBot&&$.isDriver;r&&n.netDriven&&(n.takeControl(),OD(n)),!r&&!n.netDriven&&n.setNetDriven(t.id),n.netDriven?n.pushNetState(t.x,t.y,t.z,t.yaw,t.crouch,t.alive):t.alive&&!n.alive?n._respawnAt(t.x,t.z):!t.alive&&n.alive&&!(performance.now()-n._backAt<1500)&&n._die(),n.health=t.hp,n._bar.scale.x=Math.max(.01,t.hp/(t.maxHp||100))}for(let t of[...Zw.keys()])e.has(t)||Qw(t)}var tT=0;function nT(){let e=performance.now();if(!$.isDriver||e-tT<66)return;tT=e;let t=e=>Math.round(e*100)/100;$.sendBots(NC.filter(e=>!e.netDriven&&e.alive).map(e=>[e.netId,t(e._posX),t(e._posY),t(e._posZ),t(e.root.rotation.y-Math.PI),!!e._crouch,e._abilityActive&&e.role===`tank`]))}function rT({id:e,ox:t,oy:n,oz:r,dx:i,dy:a,dz:o,w:s}){let c=new R(t,n,r),l=new R(i,a,o),u=new Lt(c,l,.5,120);u.layers.enable(1);let d=u.intersectObjects(jC?.hitObjects??[],!1)[0],f=d?d.distance:120,m=Zw.get(e),h=m?.team;s&&m&&m.gunId!==s&&m.carry(s);let g=h===VC()?5614335:16724770,_=new p(.03,.03,1.1,5),v=new L({color:g}),y=new z(_,v);y.quaternion.setFromUnitVectors(new R(0,1,0),l),y.position.copy(c),X.add(y),dT.push({mesh:y,age:0,maxAge:f/90,update(){y.position.copy(c).addScaledVector(l,90*this.age)},onRemove(){X.remove(y),_.dispose(),v.dispose()}}),c.distanceTo(Q.root.position)<40&&J.incomingShot?.(),m&&GT?.shot(m,c,c.clone().addScaledVector(l,f),g,90,`bot`)}$.onDamaged=({amount:e,by:t,byId:n,x:r,z:i,lethal:a})=>{let o=new R(r,1,i);Q.killcamTarget=Zw.get(n)??null,a?(Q._iframes=0,Q.takeDamage(Q.hp+(Q.overshield??0)+999,t,o)):Q.takeDamage(e,t,o)},$.onShot=e=>rT(e),$.onPosCorrect=({x:e,y:t,z:n})=>{Q.root.position.set(e,t,n),Q.velocity.set(0,0,0)};var iT=null;Q.onDeath=()=>{CT.onDeath();let e=Q.killcamTarget,t=document.getElementById(`killed-by`);if(t&&e&&e.alive!==void 0){let n=Math.max(0,Math.round(e.health));t.innerHTML=``,t.append(`KILLED BY ${String(e.botName??`Enemy`).toUpperCase()}`);let r=document.createElement(`div`);r.className=`killcam-sub`,r.textContent=`${Eh(e.role).toUpperCase()} · ${n} HP LEFT`,t.append(r)}HC?.recordKill(iT,`player`),iT=null,$.room&&$.sendDied()},Q.onHurt=e=>tO.rumble(Math.min(.9,.2+e/60),.3,120),Q.onRespawn=()=>{$E.clear(),Q.weapon?.ammo<Q.weapon?.magSize&&(Q.weapon.ammo=Q.weapon.magSize),$.room&&$.sendSpawned()};function aT(e,t=!1){switch(e){case`RangerRifle`:J.rifleShot();break;case`EclipseRifle`:J.eclipseShot();break;case`MoonRifle`:J.moonRifleShot();break;case`StarGun`:J.starGunShot();break;case`MoonShotgun`:J.shotgunBlast();break;case`CraterMaker`:J.craterBlast();break;case`MeteorMinigun`:J.minigunFire();break;case`MoonSniper`:J.sniperCrack();break;case`MoonPistol`:J.pistolPop();break;case`LifelineCarbine`:J.carbineShot();break;case`NebulaBeam`:break;case`VoidCannon`:J.voidShot();break;case`SpaceKnife`:t?J.knifeHit():J.knifeSwing();break;default:J.gunshot()}}function oT(e,t){let n=Z.getWorldPosition(new R),r=Z.getWorldDirection(new R),i=Q.weapon.view?.muzzleWorld()??n,a=Q.weapon.energyColor??65518;if(e.launch){let o=e.launch.speed,s=PC?.trace(n,r,60)?.distance??60;GT.shot(`player`,i,n.clone().addScaledVector(r,s),a,o,t)}else(e.bolts??[e]).forEach((e,o)=>GT.shot(`player`,i,e.point??e.to??n.clone().addScaledVector(r,60),a,160,o?null:t))}Q.onShot=e=>{let t=Gy(Q.weapon),n=BC.profile?.punch??.01;if(tO.rumble(Math.min(1,n*14),Math.min(1,.15+n*10),n>.015?140:55),aT(t,e.hit),GT&&!e.slash&&oT(e,t),$.room&&!e.slash){let n=Z.getWorldPosition(new R),r=e.point??e.to??e.bolts?.[0]?.point??null,i=r?r.clone().sub(n):Z.getWorldDirection(new R);i.lengthSq()>1e-6&&$.sendShot(n,i.normalize(),t)}if(PC&&!e.slash){let n=Z.getWorldPosition(new R),r=sT[t]??25;for(let t of e.bolts??[e])t.point&&!t.dummy&&PC.shot(n,t.point,r)}e.slash?qw(e):e.launch?cE(e.launch):e.beam?hE(e):e.bolts?e.bolts.forEach((e,t)=>Kw(e,{muzzle:t===0})):Kw(e)};var sT={MoonSniper:110,MoonRifle:40,MeteorMinigun:14,MoonShotgun:16,StarGun:16,MoonPistol:28,NebulaBeam:9},cT=e=>{let t=e.root.position.clone();return t.y+=1,t},lT=e=>jC?.nav?.floorAt(e.x,e.z,e.y+.1,.3)??0,uT=[],dT=[],fT=90,pT=!1,mT=()=>pT||matchMedia(`(prefers-reduced-motion: reduce)`).matches;function hT(e,t){ky.shake(e,t)}var gT=0;function _T(e,t){KC.className=`visible`+(t?` kill`:e?` head`:``),gT=t?.45:e?.28:.18,qC.classList.add(`hit-flash`),setTimeout(()=>qC.classList.remove(`hit-flash`),90),e?J.hitHead():J.hitBody(),t?J.killConfirm(e):e?J.hitMarkerHead():J.hitMarker()}Q.onHit=e=>{let t=e.hits?.length>0?e.hits:[e],n=t.filter(e=>e.dummy&&!Rl(e.dummy));if(n.length===0){let e=t.find(e=>!e.dummy&&e.point);e&&Fw(e.point,16755268,3,2,.12);return}let r=n.some(e=>e.isHeadshot),i=n.filter(e=>e.killed);for(let e of n)e.point&&Fw(e.point,e.isHeadshot?16768256:65518,e.isHeadshot?14:8,e.isHeadshot?5:3,e.isHeadshot?.35:.22);_T(r,i.length>0),r&&fx.progress(`headshot`),i.some(e=>e.isHeadshot)&&(WE(`HEADSHOT`,`#ffdd00`,.9),Ev.call(`headshot`,0));for(let e of i)wT(e.dummy,e.point);let a=Gy(Q.weapon);a&&a!==`SpaceKnife`&&vT(a,n.length,i.length,i.filter(e=>e.isHeadshot).length)};function vT(e,t,n,r=0){let i=Uy.addXP(e,Math.min(t,jy.maxHitsPerShot)*jy.hit+n*jy.kill+r*jy.headshotKill);if(!i.leveledUp)return;Nw();let a=i.unlocked.length?` · ${i.unlocked.map(e=>e.name).join(`, `)} unlocked`:``;WE(`${(bw[bT(e)]??e).toUpperCase()} LEVEL ${i.level}${a}`,`#66ddff`,2.2)}var yT={RangerRifle:`ranger_rifle`,EclipseRifle:`eclipse_rifle`,MoonRifle:`moon_rifle`,StarGun:`star_gun`,MeteorMinigun:`meteor_minigun`,MoonShotgun:`moon_shotgun`,CraterMaker:`crater_maker`,MoonSniper:`moon_sniper`,MoonPistol:`moon_pistol`,LifelineCarbine:`lifeline_carbine`,NebulaBeam:`nebula_beam`,VoidCannon:`void_cannon`},bT=e=>yT[e]??e,xT=Object.fromEntries(Object.entries(yT).map(([e,t])=>[t,e]));function ST(e,t){let n=NC.filter(e=>e.alive&&!Rl(e));n.forEach(t=>t.setHighlight(e,!0)),setTimeout(()=>n.forEach(e=>e.setHighlight(null)),t*1e3)}var CT=new ab({recon(){ST(16772608,4),Fw(cT(Q),16772608,3,30,.4),WE(`RECON SWEEP`,`#ffee00`,1.6)},shield(){Q.overshield=Math.max(Q.overshield??0,50),Q._updateHealthHUD(),Fw(cT(Q),8978346,5,4,.3),WE(`OVERSHIELD`,`#88ffaa`,1.6)},orbital(){yE(),WE(`ORBITAL STRIKE INBOUND`,`#00ffff`,1.8)},visor(){ST(65535,10),WE(`SEEKER VISOR`,`#00ffff`,1.8)}},{onEarned(e){WE(`${e.name.toUpperCase()} READY${za.touch?``:` · PRESS ${za.label(`killstreak`)}`}`,`#ffcc44`,2),J.killConfirm?.(!1)}});function wT(e,t,n=null){if(Rl(e))return;$.sendKill(),HC?.recordKill(`player`,e);let r=hw;if(hw=Math.min(gw,hw+1),CT.onKill(),ET(),hw>=gw&&r<gw?Ev.call(`ult_ready`,1):(Ev.call(`kill`,0),Mv.call(_w,`kill`)),t){let r;if(n){let e=t.x-n.x,i=t.z-n.z,a=Math.hypot(e,i);if(a>.001)r=new R(e/a,0,i/a);else{let e=Math.random()*Math.PI*2;r=new R(Math.cos(e),0,Math.sin(e))}}else r=new R,Z.getWorldDirection(r);let i=r.clone().multiplyScalar(3+Math.random()*2).add(new R(0,4,0));ey.spawn(X,t.clone(),i,e.team===0?3368652:13382451)}}var TT=[];function ET(){let e=Date.now();TT.push(e),TT=TT.filter(t=>e-t<4e3);let t=TT.length;t>=5?(Ev.call(`rampage`,2),Gv.notifyMoment(`RAMPAGE!`)):t===4?(Ev.call(`quad_kill`,2),Gv.notifyMoment(`Quad Kill`)):t===3?(Ev.call(`triple_kill`,1),Gv.notifyMoment(`Triple Kill`)):t===2&&(Ev.call(`double_kill`,1),Gv.notifyMoment(`Double Kill`),fx.progress(`double_kill`)),fx.progress(`kill`)}function DT(e,t,n){let r=document.createElement(`div`);for(r.className=`kf-entry team-${n===0?`a`:`b`}`,r.textContent=`${e}  ×  ${t}`,XC.prepend(r);XC.children.length>5;)XC.removeChild(XC.lastChild);setTimeout(()=>{r.classList.add(`fade`)},4500),setTimeout(()=>{r.parentNode&&XC.removeChild(r)},5100)}function OT(e,t){JC.textContent=`ALPHA   ${e}`,YC.textContent=`${t}   BRAVO`}$.onScoreUpdate=({teamAScore:e,teamBScore:t})=>OT(e,t),$.onKillFeed=({killerName:e,victimName:t,killerTeam:n,killerId:r,victimId:i})=>{let a=$.isPrivate&&r===$.room.sessionId;if(DT(e,t,HC?.mode===`ffa`?+!a:n),$.isPrivate){let e=e=>e===$.room.sessionId?`player`:Zw.get(e);e(r)&&e(i)&&r!==i&&GT?.kill(e(r),e(i))}let o=a&&Zw.get(i);o&&wT(o,o.root.position.clone())},$.onMatchOver=e=>{if($.isPrivate)return kT(e);let{winner:t,teamAScore:n,teamBScore:r}=e;UT(t,n??$.teamAScore,r??$.teamBScore);let i=$.getLocalPlayer()?.team,a=t===`A`?0:t===`B`?1:-1,o=$.getLocalPlayer();MT(i===a,o?.kills??0,o?.assists??0)};function kT({winner:e,winnerName:t,place:n,won:r,kills:i,teamAScore:a,teamBScore:o,pct:s,knockout:c,final:l}){let[u,d]=HC.teamNames,f={A:u,B:d}[e]??t,p=e===`draw`?`Draw`:t&&r?`You win!`:`${f} ${t?`wins`:`win`}`,m;if(m=HC.mode===`ffa`?`You finished ${AT(n)} with ${i} ${i===1?`kill`:`kills`}`:HC.mode===`payload`?e===`A`?`Payload delivered`:`Payload stopped at ${Math.floor(s)}%`:`${a} – ${o}`,l&&r)m+=` · tournament champion`;else if(c&&!l){let e=r||HC.mode===`ffa`&&n<=4;m+=e?` · still in the tournament`:` · knocked out`}YT(()=>{UT(e===`draw`?``:r?`A`:`B`,0,0,p,m),document.getElementById(`win-title`).textContent=e===`draw`?`Match over`:r?`Victory`:`Defeat`,document.getElementById(`win-next`).textContent=`Back to the lobby in a moment…`,MT(r,i,0,{online:!1}),setTimeout(jT,6e3)},{wait:.8,atMost:10})}var AT=e=>`${e}${[`th`,`st`,`nd`,`rd`][e%100>10&&e%100<14?0:e%10]??`th`}`;function jT(){$.disconnect(),location.reload()}$.onDropped=()=>{!KT&&!HT.classList.contains(`visible`)&&jT()},$.onMatchStart=()=>{Q.hp=Q.maxHp,Q._updateHealthHUD(),Q.root.position.copy(Q.spawnPoint),Q.root.rotation.y=Q.spawnYaw,WE(`GO!`,`#7dffb0`,1.6),Ev.call(`match_start`,1)},$.onPack=({i:e})=>FC[e]?.take(),$.onBlast=({x:e,y:t,z:n,r,color:i})=>{let a=new R(e,t,n);PC?.explode(a,r,{color:i,echo:!0}),GT?.blast(a,r,i)};function MT(e,t,n,{online:r=!0}={}){e?(Ev.call(`match_win`,2),r&&Ev.call(`points_earned`,1),Mv.call(_w,`win`)):Ev.call(`match_lose`,2);{e&&fx.progress(`win`);let r=ex.matchXp(t,n,e),i=ex.addXP(r);i.leveledUp&&(WE(`LEVEL ${i.level}!`,`#7eb8ff`,3),Ev.speak(`Level ${i.level} reached!`,1))}}$.onMatchReset=()=>{WT(),OT(0,0)},$.onChatMessage=({sender:e,text:t,team:n})=>kx.receive(e,t,n),$.onPing=({type:e,x:t,z:n,senderName:r})=>Ux.receiveRemote(e,t,n,r),$.onRankedResult=({delta:e,rating:t,tier:n})=>{let r=rx.mmr;rx.setMmr(t),rx.updateBadge(),rx.showRankChange(r,t),WE(`RANKED ${e>=0?`+`:``}${e} · ${n} ${t}`,e>=0?`#7dffb0`:`#ff8a8a`,4)},$.onMmrUpdate=({mmr:e})=>{if($.room?.name===`ranked`)return;let t=rx.mmr;rx.setMmr(e),rx.showRankChange(t,e)};var NT=document.getElementById(`scoreboard`),PT=document.getElementById(`sb-a`),FT=document.getElementById(`sb-b`),IT=document.getElementById(`sb-team-a-rows`),LT=document.getElementById(`sb-team-b-rows`),RT=document.getElementById(`sb-title`);function zT(){let e=HC?.mode===`ffa`,t=HC?.teamNames??[`Alpha`,`Bravo`];RT.textContent=HC?HC.scoreboardTitle:`Team Deathmatch · First to 50`,document.querySelector(`.sb-team.a .sb-team-header`).textContent=e?`Players`:`${t[0]} Team`,document.querySelector(`.sb-team.b .sb-team-header`).textContent=`${t[1]} Team`,document.querySelector(`.sb-team.b`).style.display=e?`none`:``;let[n,r]=HC?HC.lastScore:[$.teamAScore,$.teamBScore];PT.textContent=n,FT.textContent=r;let i=HC?HC.getPlayers():$.getPlayers(),a=e=>e.sort((e,t)=>t.kills-e.kills).map(e=>`<div class="sb-row${e.isBot?` bot`:``}${e.alive?``:` dead`}">
       <div class="name">${BT(e.name)}<span class="role">${Eh(e.role)}</span></div>
       <div class="kd k">${e.kills}</div><div class="kd d">${e.deaths}</div>
     </div>`).join(``);IT.innerHTML=a(i.filter(e=>e.team===0)),LT.innerHTML=a(i.filter(e=>e.team===1))}function BT(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function VT(e){e&&zT(),NT.classList.toggle(`visible`,e)}document.addEventListener(`keydown`,e=>{e.code===`Tab`&&ED&&(e.preventDefault(),Q.locked&&VT(!0))}),document.addEventListener(`keyup`,e=>{e.code===`Tab`&&VT(!1)});var HT=document.getElementById(`win-screen`);function UT(e,t,n,r=null,i=null){document.getElementById(`win-team`).textContent=r??(e===`A`?`Alpha Victory`:e===`B`?`Bravo Victory`:`Draw`),document.getElementById(`win-team`).className=e===`A`?`a`:e===`B`?`b`:``,document.getElementById(`win-score`).textContent=i??`${t} – ${n}`,HT.classList.add(`visible`)}function WT(){HT.classList.remove(`visible`)}var GT=null,KT=null,qT=document.getElementById(`replay`);function JT(){let e=new Wc(X,0,0,aD,[]);e.applyTeamColor(+(VC()===1)),e.carry(Gy(Q.weapon)),e.botName=`You`,GT=new fv({scene:X,camera:Z,player:Q,standIn:e,solids:()=>jC.hitObjects,render:(e,t)=>e===Z?OC.render(t):OC.renderView(X,e,t),world:e=>{jC.update(e),PC?.update(e),cO(e)},gun:()=>({ads:BC.adsProgress,view:Q.weapon?.view}),sound:e=>e===`bot`?J.incomingShot():aT(e,!0),boom:(e,t,n)=>{PC?.explode(e,t,{color:n,echo:!0}),J.explosion(10)}})}function YT(e,{wait:t=1.1,atMost:n=0}={}){if(mT()||!GT?.last)return e();let r=KT={wait:t,done:()=>{KT===r&&(KT=null,QT(),e())}};n&&setTimeout(r.done,n*1e3)}var XT=[];function ZT(){if(!GT.play(()=>KT?.done()))return KT.done();Q.frozen=!0,Q.releaseAll(),XT=[...uT,...dT].map(e=>e.mesh).concat(ey.meshes,mE.mesh).filter(e=>e?.visible);for(let e of XT)e.visible=!1;Tw.dark();let e=e=>e===GT.standIn?`You`:e.botName??`Ranger`;document.getElementById(`replay-names`).textContent=`${e(GT.last.killer)}  ×  ${e(GT.last.victim)}`,document.getElementById(`replay-skip`).textContent=za.touch?`Tap to skip`:`${za.pad?za.label(`jump`):`Click`} to skip`,qT.hidden=!1,document.body.classList.add(`replaying`)}function QT(){if(Q.frozen){GT.stop(),Q.frozen=!1,Q.releaseAll();for(let e of XT)e.visible=!0;XT=[],qT.hidden=!0,document.body.classList.remove(`replaying`)}}var $T=()=>{GT?.canSkip&&KT?.done()};Q.onSkip=$T,qT.addEventListener(`click`,$T);var eE={fuse:1.7,radius:7,damage:160},tE=new we(.13,1),nE=new x(.135,.025,6,18),rE=new At({color:3752796,roughness:.45,metalness:.5});function iE(){if(pw>0||Q.dead)return;pw=mw,kw=.18,J.grenadeThrow();let e=new R;Q.pitchObj.getWorldPosition(e),e.y-=.2;let t=new R;Z.getWorldDirection(t);let n=new L({color:16742938}),r=new T;r.add(new z(tE,rE),new z(nE,n)),r.position.copy(e),X.add(r);let i=Tw.grab(16742938,4,4,e);uT.push({mesh:r,vel:t.multiplyScalar(17).add(new R(0,3.2,0)),age:0,maxAge:eE.fuse,bounces:!0,update(e){r.rotation.x+=e*9,r.rotation.z+=e*6;let t=Math.sin(this.age*(10+this.age*22))>0;n.color.setHex(t?16765562:16730624),i.owns()&&(i.light.position.copy(r.position),i.light.intensity=t?6:1.5)},onBounce(e){e>1.5&&J.grenadeBounce(Math.min(1,e/12))},onExplode(e){i.release(),n.dispose(),aE(e)}})}function aE(e){oE(e,{radius:eE.radius,damage:eE.damage,min:25})}function oE(e,{radius:t,damage:n,min:r,color:i=16751168,fire:a,cover:o=300,struck:s=null,gun:c=null}){let l=e.distanceTo(Q.root.position);Fw(e.clone().setY(e.y+.6),i,40,t*2.4,.4);let u=e.clone().setY(e.y+.35),d=0,f=0;for(let i of[...NC]){if(!i.alive||Rl(i))continue;let a=i.root.position.clone();a.y+=1.1;let o=u.distanceTo(a);i!==s&&(o>t||PC?.trace(u,a.clone().sub(u).normalize(),o-.4))||(d++,i.takeDamage(i===s?n:Math.max(r,Math.round(n*(1-o/t))),!1)&&(f++,wT(i,i.root.position.clone(),e)))}d&&_T(!1,f>0),d&&c&&vT(c,d,f),PC?.explode(e,t,{color:a,damage:o}),GT?.blast(e,t,a??i),J.explosion(l),l<22&&hT(.03*(1-l/22),.45)}var sE=new C(1,16,12);function cE(e){let t=Gy(Q.weapon),n=Q.weapon.energyColor,r=Z.getWorldPosition(new R),i=Z.getWorldDirection(new R),a=Q.weapon.view.muzzleWorld().sub(r).clone(),o=new L({color:16777215}),s=new L({color:n,transparent:!0,opacity:.55,depthWrite:!1}),c=new T,l=new T,u=new z(sE,s),d=new z(sE,o);d.scale.setScalar(e.size*.55),u.scale.setScalar(e.size),l.add(d,u),l.position.copy(a),c.add(l),c.position.copy(r),X.add(c);let f=Tw.grab(n,6,6,r);Fw(Q.weapon.view.muzzleWorld(),n,8,3,.08),uT.push({mesh:c,vel:i.multiplyScalar(e.speed).add(new R(0,e.lift,0)),gravity:e.gravity,age:0,maxAge:4,hitsEnemies:!0,size:e.size,update(){l.position.copy(a).multiplyScalar(Math.max(0,1-this.age/.22)),u.scale.setScalar(e.size*(1+.18*Math.sin(this.age*40))),f.owns()&&f.light.position.copy(c.position).add(l.position)},onExplode(r,i){f.release(),o.dispose(),s.dispose(),oE(r,{radius:e.radius,damage:e.damage,min:e.min,color:n,fire:n,cover:e.damage*1.6,struck:i,gun:t})}})}var lE=new R,uE=new R;function dE(e,t,n,r){uE.copy(t).multiplyScalar(n);let i=uE.x**2+uE.z**2;for(let t of NC){if(!t.alive||Rl(t))continue;let n=i?Math.max(0,Math.min(1,((t._x-e.x)*uE.x+(t._z-e.z)*uE.z)/i)):0;lE.copy(e).addScaledVector(uE,n);let a=t._root?.position.y??0;if(!(Math.hypot(t._x-lE.x,t._z-lE.z)>.42+r||lE.y<a-r||lE.y>a+2+r))return e.copy(lE),t}return null}var fE=new L({color:11992892,transparent:!0,opacity:.75,blending:2,depthWrite:!1}),pE=new L({color:16777215}),mE={mesh:new T,left:0,dist:0,shots:0};{let e=new p(1,1,1,10,1,!0).translate(0,.5,0).rotateX(Math.PI/2),t=new z(e,fE),n=new z(e,pE);n.scale.set(.4,.4,1),mE.mesh.add(t,n),mE.mesh.visible=!1,t.frustumCulled=n.frustumCulled=!1,X.add(mE.mesh)}function hE(e){let t=Z.getWorldPosition(new R);mE.left=.12,mE.dist=e.point?e.point.distanceTo(t):45,!(!e.hit||mE.shots++%3)&&(Fw(e.point,11992892,8,3,.15),Uw(e.point,11992892))}function gE(e){mE.left-=e;let t=Q.weapon?.view,n=mE.left>0&&!Q.dead&&Gy(Q.weapon)===`NebulaBeam`;if(mE.mesh.visible=n,!n)return!1;let r=t.muzzleWorld(),i=Z.getWorldPosition(new R).addScaledVector(Z.getWorldDirection(new R),mE.dist),a=.016+.004*Math.sin(performance.now()/18);return mE.mesh.position.copy(r),mE.mesh.lookAt(i),mE.mesh.scale.set(a,a,r.distanceTo(i)),!0}function _E(){if(pw>0||Q.dead)return;pw=mw,Q.bubbleDomeActive=!0;let e=new C(1.8,16,12),t=new L({color:4495871,transparent:!0,opacity:.18,side:0,depthWrite:!1}),n=new z(e,t);Q.root.add(n),n.position.y=1;let r=0;dT.push({mesh:n,age:0,maxAge:4,update(e){r+=e,t.opacity=.12+.08*Math.sin(r*6)},onRemove(){Q.root.remove(n),Q.bubbleDomeActive=!1}})}function vE(){Q.dead||(Q.ultReady=!1,hw=0,fx.progress(`ult_used`),yE())}function yE(){let e=new Lt;e.layers.enable(1),e.setFromCamera({x:0,y:0},Z);let t=e.intersectObjects(jC.hitObjects,!1),n=t.length>0?t[0].point.clone():(()=>{let e=new R;return Z.getWorldDirection(e),Z.getWorldPosition(new R).addScaledVector(e,20)})();n.y=lT(n);let r=new Mt(.6,.85,32),i=new L({color:65535,side:2}),a=new z(r,i);a.rotation.x=-Math.PI/2,a.position.copy(n),a.position.y+=.05,X.add(a),setTimeout(()=>{X.remove(a);let e=new p(.3,.3,80,12),t=new L({color:65535,transparent:!0,opacity:.85}),r=new z(e,t);r.position.copy(n),r.position.y=40,X.add(r),Fw(n.clone().add({x:0,y:1,z:0}),65535,20,15,.5),PC?.explode(n,8,{color:5628159,damage:600}),J.explosion(n.distanceTo(Q.root.position)),NC.forEach(e=>{e.alive&&!Rl(e)&&Math.hypot(e._x-n.x,e._z-n.z)<=5&&e.takeDamage(500,!1)&&wT(e,e.root.position.clone(),n)}),dT.push({mesh:r,age:0,maxAge:.5,update(e){t.opacity=.85*(1-this.age/this.maxAge)},onRemove(){X.remove(r)}})},2e3)}function bE(){Q.dead||(Q.ultReady=!1,hw=0,fx.progress(`ult_used`),Q.velocity.y=22,Q.onGround=!1,Q._groundSlamPending=!0)}function xE(){if(!Q._groundSlamPending||!Q.onGround)return;Q._groundSlamPending=!1;let e=Q.root.position.clone();Fw(e.clone().setY(e.y+.5),16729088,16,12,.6);let t=new Mt(.2,.5,32),n=new L({color:16746496,side:2,transparent:!0,opacity:.9}),r=new z(t,n);r.rotation.x=-Math.PI/2,r.position.copy(e),r.position.y+=.05,X.add(r),dT.push({mesh:r,age:0,maxAge:.55,update(e){let t=this.age/this.maxAge;r.scale.setScalar(1+t*16),n.opacity=.9*(1-t)},onRemove(){X.remove(r)}}),NC.forEach(t=>{t.alive&&!Rl(t)&&t.root.position.clone().distanceTo(e)<=8&&t.takeDamage(200,!1)&&wT(t,t.root.position.clone(),e)}),hT(.04,.25)}function SE(){pw>0||Q.dead||(pw=mw,NC.forEach(e=>{e.alive&&!Rl(e)&&(e.root.position.clone().distanceTo(Q.root.position)>25||(e.setHighlight(16772608),setTimeout(()=>e.setHighlight(null),3e3)))}),Fw(cT(Q),16772608,3,30,.4))}function CE(){if(Q.dead)return;Q.ultReady=!1,hw=0,fx.progress(`ult_used`);let e=NC.filter(e=>!Rl(e));e.forEach(e=>e.setHighlight(65535,!0)),setTimeout(()=>e.forEach(e=>e.setHighlight(null)),1e4),WE(`WALLHACK ACTIVE`,`#00ffff`,3)}function wE(){if(pw>0||Q.dead)return;pw=mw,Q.overshield=Math.max(Q.overshield,50),Fw(cT(Q),8978346,5,4,.3);let e=6,t=setInterval(()=>{e-=.1,Q.overshield>0&&(Q.overshield=Math.max(0,Q.overshield-50/60)),e<=0&&clearInterval(t)},100)}function TE(){if(Q.dead)return;Q.ultReady=!1,hw=0,fx.progress(`ult_used`);let e=Q.moveSpeedMult;Q.moveSpeedMult=e*1.35;let t=document.getElementById(`overdrive-vignette`);t&&t.classList.add(`visible`),WE(`OVERDRIVE!`,`#ff8800`,2.5),setTimeout(()=>{Q.moveSpeedMult=e,t&&t.classList.remove(`visible`)},8e3)}function EE(){Q.ultReady=!1,hw=0,fx.progress(`ult_used`)}function DE(e,t,n,r=0){NC.forEach(i=>{if(!i.alive||Rl(i))return;let a=Math.hypot(i._x-e.x,i._z-e.z);if(a>t||Math.abs(i.root.position.y-e.y)>Math.max(2.5,t*.7))return;let o=Math.max(r,Math.round(n*(1-a/t)));i.takeDamage(o,!1)&&wT(i,i.root.position.clone(),e)})}function OE(e,t,n,r){let i=new Mt(.2,.45,32),a=new L({color:t,side:2,transparent:!0,opacity:.9,depthWrite:!1}),o=new z(i,a);o.rotation.x=-Math.PI/2,o.position.set(e.x,lT(e)+.06,e.z),X.add(o),dT.push({mesh:o,age:0,maxAge:r,update(){let e=this.age/this.maxAge;o.scale.setScalar(1+e*n*2.2),a.opacity=.9*(1-e)},onRemove(){X.remove(o),i.dispose(),a.dispose()}})}function kE(e,t,n,r,i=3,a=.12){let o=new R;Q.pitchObj.getWorldPosition(o),o.y-=.3;let s=new R;Z.getWorldDirection(s),s.y+=.2,s.normalize();let c=new z(new C(a,8,8),new L({color:e}));c.position.copy(o),X.add(c),uT.push({mesh:c,vel:s.multiplyScalar(t).add(new R(0,n,0)),age:0,maxAge:i,onExplode:r})}function AE(e=40){let t=new Lt;t.layers.enable(1),t.setFromCamera({x:0,y:0},Z);let n=t.intersectObjects(jC.hitObjects,!1)[0],r=t.ray.intersectPlane(new m(new R(0,1,0),0),new R),i=r?r.distanceTo(t.ray.origin):1/0,a;return a=n&&n.distance<Math.min(e,i)?n.point.clone():i<e?r:t.ray.origin.clone().addScaledVector(t.ray.direction,Math.min(e,20)),a.y=lT(a),a}function jE(e,t){let n=document.getElementById(e);n&&(n.classList.add(`visible`),setTimeout(()=>n.classList.remove(`visible`),t))}function ME(){pw>0||Q.dead||(pw=mw,kE(12277247,16,4,e=>{Fw(e,12277247,12,9,.45),DE(e,5,90,25);let t=new Ot(3,32),n=new L({color:12277247,transparent:!0,opacity:.35,depthWrite:!1}),r=new z(t,n);r.rotation.x=-Math.PI/2,r.position.set(e.x,lT(e)+.05,e.z),X.add(r);let i=0;dT.push({mesh:r,age:0,maxAge:3,update(t){n.opacity=.35*(1-this.age/this.maxAge)+.05*Math.sin(this.age*20),i+=t,i>=.5&&(i-=.5,DE(e,3,15,15))},onRemove(){X.remove(r),t.dispose(),n.dispose()}})}))}function NE(){if(Q.dead)return;EE();let e=AE(45);OE(e,16733474,3,3.2),WE(`FIRE STORM`,`#ff5522`,2);for(let t=0;t<8;t++)setTimeout(()=>{let t=Math.random()*Math.PI*2,n=Math.random()*6,r=new R(e.x+Math.cos(t)*n,e.y+1,e.z+Math.sin(t)*n);r.y=lT(r);let i=new p(.18,.18,30,8),a=new L({color:16737843,transparent:!0,opacity:.9}),o=new z(i,a);o.position.set(r.x,r.y+15,r.z),X.add(o),Fw(r.clone().setY(r.y+.8),16733474,10,7,.35),DE(r,2.5,60,60),dT.push({mesh:o,age:0,maxAge:.3,update(){a.opacity=.9*(1-this.age/this.maxAge)},onRemove(){X.remove(o),i.dispose(),a.dispose()}})},300+t*370)}function PE(){if(pw>0||Q.dead)return;pw=mw;let e=Q.root.position.clone();Fw(e.clone().setY(e.y+.6),16755251,12,9,.4),OE(e,16755251,6,.45),hT?.(.03,.2),NC.forEach(t=>{if(!t.alive||Rl(t))return;let n=t._x-e.x,r=t._z-e.z,i=Math.hypot(n,r);if(i>6||Math.abs(t.root.position.y-e.y)>3)return;if(t.takeDamage(70,!1)){wT(t,t.root.position.clone(),e);return}let a=3.5/(i||1);for(let e=0;e<7;e++)t._tryMove?.(n*a/7,r*a/7)})}function FE(){Q.dead||(EE(),kE(16724736,13,6,e=>{OE(e,16729088,9,.5),Fw(e.clone().setY(e.y+1),16764006,6,18,.5),setTimeout(()=>{Fw(e.clone().setY(e.y+1),16724736,26,20,.7),Fw(e.clone().setY(e.y+2),16768392,14,12,.9),Gw?.(e,16724736),hT?.(.06,.4),DE(e,9,320,40)},500)},3.5,.22),WE(`CRATER BOMB`,`#ff4400`,1.8))}function IE(){if(pw>0||Q.dead)return;pw=mw;let e=new R(Q.velocity.x,0,Q.velocity.z);e.lengthSq()<.5&&(Z.getWorldDirection(e),e.y=0),e.normalize();let t=.25,n=0;Fw(cT(Q),6741503,5,5,.25),jE(`overdrive-vignette`,250),dT.push({mesh:null,age:0,maxAge:.18,update(r){let i=Math.min(8-n,8/.18*r);for(let r=0;r<i;r+=t){let r=Q.root.position.x+e.x*t,i=Q.root.position.z+e.z*t;if(!Q.canBeAt(r,i)){n=8;return}Q.root.position.x=r,Q.root.position.z=i,n+=t}}})}function LE(){Q.dead||(EE(),RE())}function RE(){Q.ghost=!0;let e=Q.moveSpeedMult;Q.moveSpeedMult=e*1.25,WE(`GHOST MODE`,`#66ddff`,2);let t=document.getElementById(`overdrive-vignette`);t?.classList.add(`visible`),setTimeout(()=>{Q.ghost=!1,Q.moveSpeedMult=e,t?.classList.remove(`visible`)},6e3)}function zE(){if(pw>0||Q.dead)return;pw=mw,Q._iframes=Math.max(Q._iframes,1.5);let e=Q.moveSpeedMult;Q.moveSpeedMult=e*1.3,Fw(cT(Q),11167487,6,5,.3),jE(`overdrive-vignette`,1500),setTimeout(()=>{Q.moveSpeedMult=e},1500)}function BE(){if(Q.dead)return;let e=new R;Z.getWorldDirection(e),e.y=0,e.normalize();let t=Q.root.position,n=null,r=-1/0;for(let i of NC){if(!i.alive||Rl(i))continue;let a=i._x-t.x,o=i._z-t.z,s=Math.hypot(a,o);if(s>20||s<.5)continue;let c=(a*e.x+o*e.z)/s;if(c<.8)continue;let l=c*2-s/20;l>r&&(r=l,n=i)}if(!n){WE(`NO TARGET`,`#aa66ff`,1);return}EE();let i=n._x-t.x,a=n._z-t.z,o=Math.hypot(i,a),s=i/o,c=a/o,l=cT(Q),u=n._x+s*1.4,d=n._z+c*1.4;Q.canBeAt(u,d,n.root.position.y)||(u=n._x-s*1.2,d=n._z-c*1.2),Q.canBeAt(u,d,n.root.position.y)&&t.set(u,n.root.position.y,d),Q.root.rotation.y=Math.atan2(-(n._x-t.x),-(n._z-t.z)),Fw(l,11167487,8,6,.3),Fw(cT(Q),11167487,12,7,.4),Q._iframes=Math.max(Q._iframes,.5),n.takeDamage(150,!1)&&wT(n,n.root.position.clone(),l),WE(`SHADOW STRIKE`,`#aa66ff`,1.5)}function VE(){if(pw>0||Q.dead)return;pw=mw;let e=new R;Q.pitchObj.getWorldPosition(e),e.y-=.3;let t=new R;Z.getWorldDirection(t),t.y+=.2,t.normalize(),J.grenadeThrow();let n=new L({color:5635976}),r=new T;r.add(new z(tE,rE),new z(nE,n)),r.position.copy(e),X.add(r);let i=Tw.grab(5635976,5,5,e);uT.push({mesh:r,vel:t.clone().multiplyScalar(12).add(new R(0,4,0)),age:0,maxAge:3,update(e){r.rotation.x+=e*8,i.owns()&&i.light.position.copy(r.position)},onExplode(e){i.release(),n.dispose(),Fw(e,5635976,8,6,.5),Q.hp=Math.min(Q.maxHp,Q.hp+40),Q._updateHealthHUD()}})}function HE(){Q.dead||(Q.ultReady=!1,hw=0,fx.progress(`ult_used`),Q.hp=Q.maxHp,Q._iframes=2,Q._updateHealthHUD(),Fw(cT(Q),5635976,12,8,.8),WE(`MASS HEAL!`,`#55ff88`,2.5))}var UE=document.getElementById(`announcer-text`);function WE(e,t=`#ffffff`,n=2.5){UE&&(UE.textContent=e,UE.style.color=t,UE.style.opacity=`1`,clearTimeout(UE._hideTimer),UE._hideTimer=setTimeout(()=>{UE.style.opacity=`0`},n*1e3))}function GE(e,t=null){_w=e,setTimeout(()=>Mv.call(e,`spawn`),600),yw=`primary`,$E.clear();let n=wh[e]??wh.rifleman;Q.maxHp=n.hp,Q.hp=n.hp,Q.moveSpeedMult=n.speedMult;let r=t??n.weapon;vw=r,Q.weapon?.dispose?.(),Q.weapon=Cw(r,Z,Q.pitchObj,Q.root,MC),kw=.18,mw=n.abilityCooldown,gw=n.ultKillsNeeded,hw=0,pw=0,iw&&(iw.textContent=n.abilityName.toUpperCase()),ow&&(ow.textContent=n.ultName.toUpperCase()),ZC&&(ZC.textContent=bw[r]??`Ranger Rifle`);let i={rifleman:iE,sniper:SE,cqb:wE,tank:_E,healer:VE,assault:ME,demolisher:PE,scout:IE,blade:zE},a={rifleman:vE,sniper:CE,cqb:TE,tank:bE,healer:HE,assault:NE,demolisher:FE,scout:LE,blade:BE};Q.onAbility=()=>{Q.dead||(pw>0?J.dryFire():(i[e]?.(),Mv.call(e,`ability`)))},Q.onUltimate=()=>{a[e]?.(),Mv.call(e,`ult`)},ZE(),qE=0,Q._updateHealthHUD(),QC&&(QC.style.display=Sw(r)?`block`:`none`)}var KE=null,qE=0,JE=document.getElementById(`slot-x`),YE=document.getElementById(`abil-x-bar`),XE={trait_dash:IE,trait_adrenaline:wE,trait_frag:iE,trait_shockwave:PE,trait_phase:zE,trait_ghost:RE};function ZE(){let e=Y.trait();e!==KE&&(KE=e,qE=e?.cooldown??0,JE.hidden=!e,e&&(document.getElementById(`abil-x-name`).textContent=e.name.toUpperCase()))}function QE(){if(!KE||Q.dead)return;if(qE>0){J.dryFire();return}let e=pw;pw=0,XE[KE.id](),pw=e,qE=KE.cooldown}var $E=new Map;function eD(e,t){yw!==t&&(Q.weapon&&$E.set(yw,Q.weapon.ammo),yw=t,Q.weapon?.dispose?.(),Q.weapon=Cw(e,Z,Q.pitchObj,Q.root,MC),BC.attach(Q.weapon),$E.has(t)&&Q.weapon.ammo!==void 0&&(Q.weapon.ammo=$E.get(t)),kw=.18,ZC&&(ZC.textContent=bw[e]??e),QC&&(QC.style.display=Sw(e)?`block`:`none`))}var tD=document.getElementById(`role-select`),nD=document.getElementById(`rs-name`),rD=document.getElementById(`rs-status`),iD=document.getElementById(`rs-join`),aD=`rifleman`,oD=`space_station`,sD=`tdm`,cD=null,lD=null,uD={ranger_rifle:`Steady all-rounder for any range`,moon_rifle:`Slower, heavier shots`,moon_sniper:`One headshot ends it`,eclipse_rifle:`Alien plasma at high speed`,star_gun:`Sprays fast up close`,moon_pistol:`Two clean hits with a quick hand`,meteor_minigun:`Spins up, then never lets go`,moon_shotgun:`Owns every doorway`,crater_maker:`Lobs shells that burst on landing`,lifeline_carbine:`Steady three-round bursts`,nebula_beam:`One steady beam, no kick`,void_cannon:`Hold to charge, let go to fire`},dD=new r_({renderer:DC,postfx:OC,environment:X.environment,area:document.getElementById(`rs-stage`),makeGun:(e,t)=>{let n=Cw(e,t,new f,new f,[]);return n.view?.model.setAttachments(Uy.equipped(Gy(n))),n},reducedMotion:mT}),fD=(e,t,...n)=>{let r=document.createElement(e);return r.className=t,r.append(...n),r};function pD({damage:e,rpm:t,mag:n}){let r=fD(`div`,`gun-stats`);for(let[i,a]of[[`Damage`,Math.sqrt(e/280)],[`Speed`,t/900],[`Ammo`,Math.sqrt(n/120)]]){let e=fD(`i`,``);e.style.setProperty(`--v`,`${Math.round(Math.min(1,Math.max(.06,a))*100)}%`),r.append(fD(`span`,``,i),e)}return r}var mD=new Map,hD=(e,t=Y.skin(e))=>{let n=t?.id??e;return mD.has(n)||mD.set(n,dD.picture(e,t)),mD.get(n)},gD=document.getElementById(`rs-unlock`),_D=null;function vD(){let e=cD,t=!Y.ownsGun(e);gD.hidden=!t,t&&(gD.textContent=_D===e?`Click again to spend ${Y.lockedText(`gun_${e}`)}`:`Unlock for ${Y.lockedText(`gun_${e}`)}`)}gD.addEventListener(`click`,async e=>{e.stopPropagation();let t=cD;if(!ig.isConnected){rD.textContent=`Sign in with your wallet first (top right).`;return}if(_D!==t){_D=t,vD();return}_D=null,gD.disabled=!0;let n=await Y.buy(`gun_${t}`,bw[t]);gD.disabled=!1,rD.textContent=n.text,vD()});function yD(e,t){let n=Th.find(t=>t.role===e)??Th[0];aD=n.role,document.querySelectorAll(`.rs-role`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.role===n.role),e.setAttribute(`aria-pressed`,e.dataset.role===n.role)}),tD.style.setProperty(`--accent`,`#${n.color.toString(16).padStart(6,`0`)}`),dD?.showClass(n);let r=document.getElementById(`rs-weapon-variants`),i=e=>{cD=e,r.querySelectorAll(`.rs-variant`).forEach(t=>{t.classList.toggle(`selected`,t.dataset.wkey===e),t.setAttribute(`aria-pressed`,t.dataset.wkey===e)}),document.getElementById(`rs-gun-name`).textContent=bw[e],document.getElementById(`rs-gun-line`).textContent=uD[e]??``,dD?.showGun(e),_D!==e&&(_D=null),rD.textContent=``,vD(),lD?.()};r.replaceChildren(...n.guns.map(e=>{let t=!Y.ownsGun(e),n=fD(`button`,`rs-variant`+(t?` locked`:``),hD(e),...t?[fD(`div`,`gun-lock`,Y.lockedText(`gun_${e}`))]:[],fD(`div`,`gun-row`,fD(`span`,`gun-name`,bw[e]),pD(xw[e].info)));return n.dataset.wkey=e,n.addEventListener(`click`,t=>{t.stopPropagation(),i(e)}),n})),i(n.guns.includes(t)?t:n.guns[0])}Y.onChange(()=>{if(!dD)return;let e=rD.textContent;for(let e of Th.flatMap(e=>e.guns))(mD.has(e)||e===cD)&&dD.setSkin(e,Y.skin(e));yD(aD,cD),rD.textContent=e}),document.getElementById(`rs-roles`).replaceChildren(...Th.map(e=>{let t=wh[e.role],n=fD(`button`,`rs-role`,fD(`div`,`role-name`,e.name),fD(`div`,`role-desc`,e.desc),fD(`div`,`role-facts`,fD(`span`,``,`${t.hp} health`),fD(`span`,``,t.abilityName)));return n.dataset.role=e.role,n.style.setProperty(`--c`,`#${e.color.toString(16).padStart(6,`0`)}`),n.addEventListener(`click`,t=>{t.stopPropagation(),yD(e.role)}),n}));for(let[e,t]of[[`space_station`,l_],[`moon_city`,u_]]){let n=document.createElement(`img`);n.src=t,n.alt=``,document.querySelector(`.rs-map[data-map="${e}"]`).prepend(n)}yD(aD),document.getElementById(`rs-settings-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),RS.open(`graphics`)}),document.getElementById(`rs-loadout-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),cb.open(xT[cD])});var bD=e=>Eb({role:e,gun:cD,names:bw,picture:(e,t)=>{let n=hD(e,t),r=document.createElement(`canvas`);return r.width=n.width,r.height=n.height,r.getContext(`2d`).drawImage(n,0,0),r}});cb.onShop=()=>bD(`traits`),document.getElementById(`rs-shop-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),bD(aD)});var xD=new ay,SD=new dy(xD,{player:()=>({name:nD.value.trim()||`Ranger`,role:aD,gun:cD}),describe:()=>`${Eh(aD)} · ${bw[cD]}`,className:Eh});{let e=document.getElementById(`rs-lobby-btn`);e.hidden=!0,e.addEventListener(`click`,e=>{e.stopPropagation(),SD.open()}),SD.onView=()=>{e.textContent=xD.room?`Lobby ${xD.code}`:`Private Games`,iD.textContent=xD.room?`Back to Lobby`:`Join Match`},xD.onMatch=e=>{!ED&&!iD.disabled?DD(e):ED&&xD.send(`busy`)},lD=()=>xD.update(SD.player()),nD.addEventListener(`change`,lD)}document.querySelectorAll(`.rs-mode`).forEach(e=>{e.addEventListener(`click`,t=>{if(t.stopPropagation(),e.classList.contains(`locked`)){rD.textContent=`Ranked needs online play, which is coming with multiplayer servers.`;return}document.querySelectorAll(`.rs-mode`).forEach(e=>e.classList.remove(`selected`)),e.classList.add(`selected`),sD=e.dataset.mode,rD.textContent=sD===`ranked`&&!ig.isConnected?`Ranked is rated by wallet: sign in with your wallet first (top right).`:``;let n=document.getElementById(`rs-sub`);n&&(n.textContent=sD===`ffa`?`Free-for-All`:sD===`ranked`?`5v5 Team Deathmatch · Ranked`:`5v5 ${ca[sD].name}`)})}),document.querySelectorAll(`.rs-map`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation(),document.querySelectorAll(`.rs-map`).forEach(e=>e.classList.remove(`selected`)),e.classList.add(`selected`),oD=e.dataset.map})});var CD=`mr_bots`,wD=`medium`,TD=sc.medium;try{sc[localStorage.getItem(CD)]&&(wD=localStorage.getItem(CD))}catch{}{let e=document.getElementById(`rs-bots`),t=()=>{e.querySelector(`b`).textContent=sc[wD].name,e.dataset.level=wD};e.addEventListener(`click`,e=>{e.stopPropagation(),wD=lc(wD);try{localStorage.setItem(CD,wD)}catch{}t()}),t()}var ED=!1;iD.addEventListener(`click`,e=>{e.stopPropagation(),xD.room?SD.open():DD()});async function DD(e=null){if(!Y.ownsGun(cD)){if(!e){rD.textContent=`${bw[cD]} is locked. Unlock it or pick another gun.`;return}yD(aD,Th.find(e=>e.role===aD).guns.find(e=>Y.ownsGun(e)))}e&&(sD=e.mode,oD=e.map,TD=sc[e.difficulty]??sc.medium);let t=nD.value.trim()||`Ranger`;za.isPhone&&kD(),rD.textContent=`Connecting…`,iD.disabled=!0;let n=sD===`ranked`;if(n){rD.textContent=ig.isConnected?`Could not start Ranked: the Fox Points server did not answer. Try again.`:`Ranked is rated by wallet: sign in with your wallet first (top right).`,iD.disabled=!1;return}jC=new(oD===`moon_city`?nc:ec)(X),jC.id=oD,MC.push(...jC.hitObjects),jC.nav=new ol(jC),PC=new F_({scene:X,map:jC,onCoverChanged:e=>{jC.nav.rebuild(),e&&J.coverBreak(e.distanceTo(Q.root.position))}});let r=[`rifleman`,`tank`,`rifleman`,`healer`],i=[Oh(aD),kh()];NC=e?[]:jC.dummyPositions.map(([e,t],n)=>{let a=sD===`ffa`?r[n%r.length]:i[n%2][n>>1]??`rifleman`,o=sD===`ffa`?10+n:n%2,s=new Wc(X,e,t,a,MC);return s.team=o,s.applyTeamColor(o===0?0:1),s.getMeshes().forEach(e=>MC.push(e)),s.nav=jC.nav,[s._posX,s._posZ]=jC.nav.nearestFree(e,t),OD(s),(sD===`ffa`||o!==0)&&(s.skill=sc[wD]),s}),FC=(jC.healthPackPositions??[]).map(([e,t])=>new Xc(X,e,t));let a=e=>{Q.spawnPoint=jC.spawnPoint.clone(),e===1&&(Q.spawnPoint.z=-Q.spawnPoint.z),Q.spawnYaw=Q.spawnPoint.z<0?Math.PI:0,Q.root.position.copy(Q.spawnPoint),Q.root.rotation.y=Q.spawnYaw};a(0),Q.walkableZones=jC.walkableZones,Q.nav=jC.nav,Q.moonGravity=jC.moonGravity??null,GE(aD,cD),CT.reset();let o=e?await $.joinPrivate(e,aD,za.isPhone):null;if(e&&!o){jT();return}let s=!o&&n?` — Ranked unavailable (${$.lastError||`server unreachable`}), unrated practice`:``;!o&&n&&(sD=`tdm`),o||FD(t),e&&PD(t),JT(),Q.regen=!o||!!e,J.preload(),PC.canBreak=!o||!!e,!e&&VC()!==0&&a(VC());let c=$.getLocalPlayer()?.role,l=``;UC.includes(aD)&&c&&c!==aD&&(l=` (${Eh(aD)} slots full — playing ${Eh(c)})`,aD=c,GE(aD)),Nb.init(),AC||(AC=!0,Gv.init(DC.domElement));let u=$.getLocalPlayer()?.team??0;kx.init(e=>$.sendChat(e),u),Ux.init(X,Z,MC,(e,t,n)=>$.sendPing(e,t,n)),mS.start(o?$:null,e=>WE(e,`#9beaff`,1.6)),fx.progress(`match_start`),e||setTimeout(()=>Ev.call(`match_start`,1),1e3),rD.textContent=o?`Joined as ${Eh(aD)} · Team ${($.getLocalPlayer()?.team??0)===0?`Alpha`:`Bravo`}${l}`:`Offline vs bots · ${ca[sD].name}${s}`,setTimeout(()=>{tD.classList.add(`hidden`),document.body.classList.add(`in-match`),IC.classList.remove(`hidden`),document.activeElement?.blur?.(),dD?.dispose(),dD=null,SD.close(),ED||(ED=!0,requestAnimationFrame(lO))},800)}function OD(e){e.getObjective=()=>HC?.objectiveFor(e)??null,e.spawnPositions=jC.dummyPositions,e.losBlockers=jC.hitObjects,e.gravity=jC.moonGravity??26,e.onRespawn=()=>{$.isPrivate&&(e._backAt=performance.now(),$.sendBotSpawn(e.netId,e._posX,e._posZ))},e.onFire=(t,n,r,i,a)=>{a===Q&&J.incomingShot(),Xw(t,n,r,i,a===Q?null:a,e)},e.onAbility=(t,n)=>{t===`healer`&&$.isPrivate&&$.sendBotHeal(e.netId),Fw(n,{tank:65416,healer:5635976,cqb:16737792,sniper:16772608,rifleman:16746496}[t]??16777215,8,5,.5)},e.getCandidates=()=>{let t=[],n=Q.ghost&&Math.hypot(Q.root.position.x-e._x,Q.root.position.z-e._z)>3;VC()!==e.team&&!n&&t.push(Q);for(let n of NC)n!==e&&(sD===`ffa`||n.team!==e.team)&&($.isPrivate||!n.netDriven)&&t.push(n);return t}}function kD(){document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.(`landscape`)).catch(()=>{})}var AD=[[-3,3],[3,3],[-5,0],[5,0],[0,3]];function jD(){if(sD===`ffa`)return;let e=jC.spawnPoint;for(let[t,n]of[[0,4],[1,5]]){let r=NC.filter(e=>e.team===t);r.slice(n).forEach($w),r.slice(0,n).forEach((n,r)=>{let[i,a]=AD[r],o=e.z-Math.sign(e.z)*a;n._respawnAt(e.x+i,t===0?o:-o)})}}function MD(e){let t=document.getElementById(`score-div`);t&&(t.textContent=sD===`payload`?`PAYLOAD`:`${e.short} · ${e.goal}`)}var ND={onScore:([e,t])=>{JC.textContent=e,YC.textContent=t},announce:(e,t)=>WE(e,t,2.2)};function PD(e){HC=new by({net:$,scene:X,map:jC,player:Q,dummies:NC,name:e,role:aD,ui:ND}),MD(HC.def),PC.share={cover:(e,t)=>$.sendCover(e,t),blast:(e,t,n)=>$.sendBlast(e,t,n)};let t=(e,t)=>{[e,t]=jC.nav.nearestFree(e,t),Q.spawnPoint=new R(e,0,t),Q.spawnYaw=t<0?Math.PI:0},n=$.getLocalPlayer();t(n.x,n.z),Q.root.position.copy(Q.spawnPoint),Q.root.rotation.y=Q.spawnYaw,HC.mode===`ffa`&&(Q.beforeRespawn=()=>{let e=([e,t])=>Math.min(...NC.filter(e=>e.alive).map(n=>Math.hypot(n._x-e,n._z-t)),999);t(...jC.dummyPositions.reduce((t,n)=>e(n)>e(t)?n:t))})}function FD(e){HC?.dispose(),jD(),MD(ca[sD]??ca.tdm),HC=new vy({mode:sD,scene:X,map:jC,player:Q,dummies:NC,name:e,role:aD,ui:{...ND,onKill:(e,t)=>GT?.kill(e,t),onKillFeed:(e,t,n)=>DT(e,t,n),onOver:({winner:e,title:t,scoreText:n,won:r,kills:i})=>{YT(()=>{UT(e,0,0,t,n),MT(r,i,0,{online:!1}),HC.resultShown()})},onReset:()=>{GT?.clear(),WT(),PC?.reset(),Q.dead||(Q.hp=Q.maxHp,Q._updateHealthHUD()),Q.root.position.copy(Q.spawnPoint),Q.root.rotation.y=Q.spawnYaw??0,hw=0}}})}rx.updateBadge(),yx.init();function ID(e){Q.mouseSensitivity=e.mouseSensitivity,eO.sensitivity=e.touchSensitivity,tO.sensitivity=e.padSensitivity,tO.deadZone=e.padDeadZone,tO.vibration=e.padVibration,nO.enabled=e.aimAssist,e.quality!==`auto`&&e.quality!==kC.current&&kC.apply(e.quality),Q.invertY=e.invertY,fT=Math.max(60,Math.min(120,e.fov)),OC.setPixelRatio(Math.min(window.devicePixelRatio,1.5)*Math.max(.5,Math.min(2,e.renderScale))),DC.setSize(window.innerWidth,window.innerHeight),OC.setSize(window.innerWidth,window.innerHeight);let t=e.masterVolume;Q_.setVolume(e.musicVolume*t),J.setVolume(e.sfxVolume*t),Ev.setVolume(e.announcerVolume*t),Mv.setVolume(e.announcerVolume*t),mS.configure({volume:e.voiceVolume*t,openMic:e.voiceMode===`open`}),Ev.setSubtitles(e.subtitles),ky.setReducedMotion(e.reducedMotion),pT=e.reducedMotion,Sy(e.streamerMode)}var LD=()=>{za.mode===`mouse`&&nD.focus()};xD.saved||Ub.init(LD),LD();var RD=document.getElementById(`rs-wallet-btn`),zD=document.getElementById(`rs-wallet-status`),BD=document.getElementById(`rs-wallet-list`),VD=document.getElementById(`rs-wallet-drop`),HD=e=>`${e.slice(0,4)}…${e.slice(-4)}`;function UD(e,t=[]){if(zD){zD.textContent=e;for(let[e,n]of t){let t=document.createElement(`button`);t.className=`rs-wallet-link`,t.textContent=e,t.addEventListener(`click`,e=>{e.stopPropagation(),n()}),zD.append(` · `,t)}}}function WD(e){BD?.replaceChildren(),RD.textContent=HD(e),RD.disabled=!1,VD.hidden=!0;let t=[[`Use another wallet`,YD],[`Sign out`,XD]];UD(`Signed in · earning Fox Points`,t),Y.refresh(),Ab(e).then(n=>{n&&ig.publicKey===e&&(UD(`Signed in · Moon Ranger holder`,t),Y.setHolder(e))})}function GD(e=``){VD.hidden=!1,BD?.replaceChildren(),RD.textContent=za.mode===`mouse`?`Connect Wallet (W)`:`Connect Wallet`,RD.disabled=!1,UD(e),Y.refresh()}async function KD(e){BD?.replaceChildren(),RD.disabled=!0,RD.textContent=`Check ${e.name}…`,UD(`Approve the sign-in message in your wallet. It is not a transaction.`);try{WD(await ig.connect(e))}catch(e){GD(e?.message||`Sign-in cancelled.`)}}function qD(e){BD.replaceChildren(),UD(`Choose your wallet`);for(let t of e){let e=document.createElement(`button`);if(e.className=`rs-wallet-choice`,typeof t.icon==`string`&&/^(data:image\/|https:)/.test(t.icon)){let n=document.createElement(`img`);n.src=t.icon,n.alt=``,e.append(n)}e.append(document.createTextNode(t.name)),e.addEventListener(`click`,e=>{e.stopPropagation(),KD(t)}),BD.append(e)}}function JD(){let e=ig.discover();if(!e.length){GD(`No Solana wallet found. Install a wallet extension such as Solflare or Backpack, then reload.`);return}let t=e.find(e=>e.name===ig.rememberedPick);if(t)return KD(t);if(e.length===1)return KD(e[0]);qD(e)}async function YD(){ig.forgetPick(),await ig.disconnect(),GD();let e=ig.discover();e.length?qD(e):JD()}async function XD(){await ig.disconnect(),GD(`Signed out of the game and solquicks.com.`)}RD&&(RD.addEventListener(`click`,e=>{e.stopPropagation(),ig.isConnected?VD.hidden=!VD.hidden:JD()}),ig.isConnected&&WD(ig.publicKey),document.addEventListener(`keydown`,e=>{e.code!==`KeyW`||ED||RD.disabled||Ob()||document.activeElement?.tagName!==`INPUT`&&RD.click()}));var ZD=()=>ED&&tD.classList.contains(`hidden`),QD=[[`primary`,()=>vw],[`pistol`,()=>`moon_pistol`],[`knife`,()=>`space_knife`]],$D={slot(e){Q.canAct&&eD(QD[e][1](),QD[e][0])},weapon(){this.slot(+(yw===`primary`))},knife(){this.slot(yw===`knife`?0:2)},trait(){Q.canAct&&QE()},killstreak(){Q.canAct&&CT.use()},ping(){Q.canAct&&Ux.placePing(`enemy`)},scoreboard:VT,voice(e){(!e||Q.locked)&&mS.talk(e)},pause(){Q.pause()},skins(){if(pg())return fg();Q.pause(),dg(vw,e=>{yw===`primary`&&Q.weapon?.view?.model.applySkin(e)},()=>Q.resume())},shop(){if(Ob())return Db();Q.pause(),Eb({role:_w,gun:vw,names:bw,onClose(){yw===`primary`&&Q.weapon?.view?.model.applySkin(Y.skin(vw)),ZE(),Q.resume()}})},settings(){if(RS.isOpen)return RS.close();Q.pause(),RS.open(za.mode===`mouse`?`graphics`:`controls`,()=>{ZD()&&Q.resume()})}};document.addEventListener(`keydown`,e=>{if(ED&&!e.repeat&&e.target?.tagName!==`INPUT`)switch(e.code){case`KeyK`:return Ob()||RS.isOpen?void 0:$D.skins();case`KeyM`:return pg()&&fg(),RS.isOpen?void 0:$D.shop();case`KeyP`:return Ob()||pg()?void 0:$D.settings();case`KeyV`:return $D.voice(!0);case`KeyX`:return $D.trait();case`Digit1`:return $D.slot(0);case`Digit2`:return $D.slot(1);case`Digit3`:return $D.slot(2);case`Digit4`:return $D.killstreak()}}),document.addEventListener(`keyup`,e=>{e.code===`KeyV`&&$D.voice(!1)}),Q.onReleaseAll=()=>mS.release();var eO=new KS(Q,$D),tO=new pC(Q,$D),nO=new CC(Q),rO=()=>HC?.phase===`playing`&&HC.timeLeft<=60?`final`:`match`;for(let e of[`click`,`keydown`])document.addEventListener(e,()=>{ED||Q_.play(`menu`)},!0);Q.onPlaying=e=>{e&&Q_.play(rO()),Q_.hush(!e),e&&za.isPhone&&!document.fullscreenElement&&kD(),eO.show(e),document.body.classList.toggle(`playing`,e),e||VT(!1)},za.onChange(EC),RS.init(ID);{let e=document.getElementById(`lock-leave`),t=!1,n=(e,t)=>document.getElementById(e).addEventListener(`click`,e=>{e.stopPropagation(),t()});n(`lock-resume`,()=>Q.resume()),n(`lock-settings`,$D.settings),n(`lock-skins`,$D.skins),n(`lock-shop`,$D.shop),n(`lock-challenges`,()=>yx.show()),n(`lock-leave`,()=>{if(t)return jT();t=!0,e.textContent=`Sure? Press again`,setTimeout(()=>{t=!1,e.textContent=`Leave match`},3e3)})}document.querySelectorAll(`.rs-map, .rs-mode`).forEach(e=>e.addEventListener(`keydown`,t=>{(t.code===`Enter`||t.code===`Space`)&&(t.preventDefault(),e.click())}));var iO=e=>()=>document.getElementById(e);oC.add({el:iO(`onboarding`),first:`#ob-skip`,back:()=>document.getElementById(`ob-skip`)?.click(),start:()=>document.getElementById(`ob-skip`)?.click()}),oC.add({el:iO(`full-settings-panel`),first:`#fs-content input, #fs-content select`,tabs:`[data-tab]`,back:()=>RS.close()}),oC.add({el:iO(`shop-panel`),tabs:`.sh-head + .sh-tabs .sh-tab`,back:()=>Db()}),oC.add({el:iO(`skin-selector`),back:()=>fg()}),oC.add({el:iO(`challenge-panel`),back:()=>yx.hide()}),oC.add({el:iO(`loadout-panel`),first:`.lo-tab.active`,tabs:`.lo-tab`,back:()=>cb.close()}),oC.add({el:iO(`lock-overlay`),first:`#lock-resume`,back:()=>Q.resume(),start:()=>Q.resume()}),oC.add({el:iO(`lobby-panel`),first:`[data-first]`,back:()=>SD.close()}),oC.add({el:iO(`role-select`),first:`.rs-role.selected`,tabs:`.rs-role`,start:()=>iD.click()}),window.addEventListener(`resize`,()=>{window.innerWidth&&window.innerHeight&&(Z.aspect=window.innerWidth/window.innerHeight,Z.updateProjectionMatrix(),DC.setSize(window.innerWidth,window.innerHeight),OC.setSize(window.innerWidth,window.innerHeight))});var aO=new Ne,oO=new Lt;oO.layers.enable(1);var sO=new R;function cO(e){for(let t=ww.length-1;t>=0;t--){let n=ww[t];n.age+=e,n.handle.owns()&&(n.handle.light.intensity=n.intensity*Math.max(0,1-n.age/n.duration)),n.age>=n.duration&&(n.handle.release(),ww.splice(t,1))}}function lO(){requestAnimationFrame(lO);let e=Math.min(aO.getDelta(),.05);if(jC){let e=Q.root.position.x,t=Q.root.position.z,{zeroGZone:n}=jC;Q.inZeroG=e>n.xMin&&e<n.xMax&&t>n.zMin&&t<n.zMax}if(HC&&!HC.online&&!Q.locked){GT?.playing?GT.draw(e):OC.render(e);return}if(GT?.playing)return GT.update(e);if(KT&&(KT.wait-=e)<=0&&(ZT(),GT.playing))return;if(za.mode!==`mouse`){let t=za.touch?eO:tO;nO.update(e,NC.filter(e=>e.alive&&!Rl(e)),jC?.hitObjects??[],t.steering),t.slow=nO.slow}if(Q.update(e),Pw(e),jC?.update(e),Nb.update(e,Q.root.position,jC?.id,jC?.calloutZones),$.room&&(eT(),!Q.dead)){let e=Q.root.position;$.sendMove(e.x,e.y,e.z,Q.root.rotation.y,Q.isCrouching,Q.hp)}NC.forEach(t=>t.update(e)),$.isPrivate&&(nT(),$.room.state.cover.forEach((e,t)=>PC.setCover(Number(t),e))),HC?.update(e),HC&&(GT?.record(e,NC),HC.phase===`playing`&&HC.timeLeft<120&&Q_.preload(`final`),Q.locked&&Q_.track&&Q_.track!==rO()&&Q_.play(rO())),ey.update(e,X),PC?.update(e),Ux.update(e),FC.forEach((t,n)=>{t.update(e),t.tryPickup(Q)&&(WE(`+50 HEALTH`,`#00ff66`,1.5),J.healthPickup(),$.isPrivate&&$.sendPack(n))}),xE();for(let t=uT.length-1;t>=0;t--){let n=uT[t];n.age+=e,n.vel.y-=(n.gravity??18)*e;let r=n.vel.length()*e,i=!1;if(jC&&r>0){oO.set(n.mesh.position,sO.copy(n.vel).normalize()),oO.far=r+.12;let e=oO.intersectObjects(jC.hitObjects,!1)[0];if(e&&n.bounces){let t=e.face.normal;n.onBounce?.(Math.abs(n.vel.dot(t))),n.mesh.position.copy(e.point).addScaledVector(t,.14),n.vel.addScaledVector(t,-1.45*n.vel.dot(t)).multiplyScalar(.72),i=!0}else e&&(n.mesh.position.copy(e.point).addScaledVector(sO,-.15),i=!0)}let a=n.hitsEnemies?dE(n.mesh.position,n.vel,i?0:e,n.size):null;a&&(n.struck=a,i=!0),i||n.mesh.position.addScaledVector(n.vel,e),n.bounces&&n.mesh.position.y<.14&&(n.mesh.position.y=.14,n.vel.y<0&&(n.onBounce?.(-n.vel.y),n.vel.set(n.vel.x*.65,-n.vel.y*.4,n.vel.z*.65))),n.update?.(e),(n.age>=n.maxAge||!n.bounces&&(i||n.mesh.position.y<=.1))&&(n.mesh.position.y=Math.max(.1,n.mesh.position.y),n.onExplode(n.mesh.position.clone(),n.struck),X.remove(n.mesh),uT.splice(t,1))}for(let t=dT.length-1;t>=0;t--){let n=dT[t];n.age+=e,n.update?.(e),n.age>=n.maxAge&&(n.onRemove?.(),dT.splice(t,1))}cO(e),pw>0&&(pw=Math.max(0,pw-e)),qE>0&&(qE=Math.max(0,qE-e)),Q.ultReady=hw>=gw;let t=BC.adsProgress,n=fT*(1+((Q.weapon?.adsZoom??1)-1)*t);Math.abs(Z.fov-n)>.001&&(Z.fov=n,Z.updateProjectionMatrix());let r=t>.85&&Gy(Q.weapon)===`MoonSniper`;fw&&fw.classList.toggle(`hidden`,!r),qC.style.visibility=r?`hidden`:`visible`;let i=Math.tan(BC.spreadDeg*Math.PI/360)/Math.tan(Z.fov*Math.PI/360)*window.innerHeight/2;qC.style.setProperty(`--gap`,`${Math.max(2,Math.min(80,i)).toFixed(1)}px`),qC.classList.toggle(`ads`,t>.6);let a=Q.weapon;if(WC.textContent=a?.reloading?`RELOADING`:`${a?.ammo??`--`} / ${a?.magSize??`--`}`,WC.classList.toggle(`low`,(a?.ammo??99)<=Math.max(1,(a?.magSize??0)*.25)&&!a?.reloading),GC.style.transform=`scaleX(${a?.reloadProgress??0})`,dw){let e=Math.min(1,Q.overshield/50);dw.style.transform=`scaleX(${e})`,dw.parentElement.style.opacity=e>0?`1`:`0`}if($C&&QC.style.display!==`none`){let e=a?.spinProgress??a?.charge??0,t=a?.charge!==void 0;$C.style.transform=`scaleX(${e})`,$C.style.background=t?e>=1?`#4df3ff`:`#ff4fd8`:e>=1?`#ff8800`:`#ffcc44`}if(gT>0&&(gT-=e,gT<=0&&(KC.className=``,gT=0)),LC){let e=Q._damageTimer>0;LC.classList.toggle(`visible`,e)}if(RC&&jC?.calloutZones){let e=Q.root.position,t=``;for(let n of jC.calloutZones)if(e.x>=n.xMin&&e.x<=n.xMax&&e.z>=n.zMin&&e.z<=n.zMax){t=n.name;break}RC.textContent=t,RC.classList.toggle(`visible`,t!==``)}if(zC){let e=HC?HC.timeLeft:$.timeLeft;if(e==null)zC.textContent=`--:--`;else{let t=Math.max(0,Math.round(e)),n=Math.floor(t/60),r=t%60;zC.textContent=`${n}:${String(r).padStart(2,`0`)}`}}if(aw){let e=pw<=0?1:1-pw/mw;aw.style.transform=`scaleX(${e})`,lw?.classList.toggle(`ready`,e>=1)}if(KE){let e=1-qE/KE.cooldown;YE.style.transform=`scaleX(${e})`,JE.classList.toggle(`ready`,e>=1)}if(sw){let e=Math.min(1,hw/gw);sw.style.transform=`scaleX(${e})`,uw?.classList.toggle(`ready`,Q.ultReady),cw&&(cw.style.opacity=Q.ultReady?`1`:`0`)}eO.update({ability:{name:iw.textContent,share:pw<=0?1:1-pw/mw},ultimate:{name:ow.textContent,share:Math.min(1,hw/gw)},trait:KE&&{name:KE.name.toUpperCase(),share:1-qE/KE.cooldown},killstreak:CT.ready.length>0,canClimb:!!Q.ledgeAhead,voice:mS.available&&(mS.isTalking?`talking`:`ready`)}),(tw-=e)<=0&&(tw=.15,nw());let o=Q.canAct&&!!Q.ledgeAhead&&Q.onGround;rw.classList.toggle(`visible`,o&&!za.touch),ky.update(e),ky.apply(Z),OC.render(e),ky.restore(Z)}export{Nd as a,Sd as c,zu as d,Tu as f,Id as i,yd as l,Kd as n,Od as o,hc as p,Vd as r,Td as s,Yd as t,md as u};