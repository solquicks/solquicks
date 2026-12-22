const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/Assets-BZyYhcjW.js","assets/rolldown-runtime-BJX4KsWX.js","assets/SkeletonUtils-CZe9l4Nj.js"])))=>i.map(i=>d[i]);
import{i as e,n as t,r as n,t as r}from"./rolldown-runtime-BJX4KsWX.js";import{$ as i,$n as a,A as o,At as s,B as c,Bn as l,C as u,Ct as d,D as f,Dn as p,Dt as m,E as h,En as g,Et as _,F as v,Fn as y,Ft as b,G as x,Gn as S,H as C,Hn as w,I as T,In as E,J as D,Jn as O,K as ee,L as k,Ln as A,M as te,Mn as j,N as ne,Nn as re,O as ie,On as ae,Ot as M,P as oe,Pn as se,Pt as ce,Q as le,Qn as N,R as ue,Rn as de,S as fe,St as pe,T as me,Tn as he,Tt as ge,U as _e,Un as ve,V as ye,Vn as be,Xn as xe,Y as Se,Yn as Ce,Z as we,Zn as Te,_ as Ee,_n as De,_t as Oe,a as ke,ar as Ae,at as je,b as Me,bn as Ne,bt as Pe,c as Fe,cr as Ie,ct as Le,d as P,dn as Re,dr as ze,dt as Be,er as Ve,et as He,f as F,fn as Ue,fr as We,ft as Ge,g as I,gt as L,h as Ke,hn as qe,ht as Je,i as Ye,ir as Xe,it as Ze,j as Qe,jn as $e,k as et,kn as tt,l as nt,lr as rt,lt as R,mn as it,mt as at,n as ot,nr as st,nt as ct,o as lt,or as ut,ot as dt,p as ft,pn as pt,pr as mt,pt as ht,q as gt,qn as _t,r as vt,rr as yt,rt as bt,sr as xt,st as St,tr as Ct,tt as wt,u as Tt,ur as Et,ut as z,v as Dt,vn as Ot,vt as kt,w as At,wt as jt,x as B,xt as Mt,y as Nt,yn as Pt,yt as Ft,z as It,zn as Lt}from"./Assets-BZyYhcjW.js";import{n as Rt}from"./SkeletonUtils-CZe9l4Nj.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function zt(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Bt(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var V={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},H={common:{diffuse:{value:new B(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new St},alphaMap:{value:null},alphaMapTransform:{value:new St},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new St}},envmap:{envMap:{value:null},envMapRotation:{value:new St},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new St}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new St}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new St},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new St},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new St},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new St}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new St}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new St}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new B(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new N},probesMax:{value:new N},probesResolution:{value:new N}},points:{diffuse:{value:new B(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new St},alphaTest:{value:0},uvTransform:{value:new St}},sprite:{diffuse:{value:new B(16777215)},opacity:{value:1},center:{value:new Te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new St},alphaMap:{value:null},alphaMapTransform:{value:new St},alphaTest:{value:0}}},Vt={basic:{uniforms:Et([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.fog]),vertexShader:V.meshbasic_vert,fragmentShader:V.meshbasic_frag},lambert:{uniforms:Et([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new B(0)},envMapIntensity:{value:1}}]),vertexShader:V.meshlambert_vert,fragmentShader:V.meshlambert_frag},phong:{uniforms:Et([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new B(0)},specular:{value:new B(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:V.meshphong_vert,fragmentShader:V.meshphong_frag},standard:{uniforms:Et([H.common,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.roughnessmap,H.metalnessmap,H.fog,H.lights,{emissive:{value:new B(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:V.meshphysical_vert,fragmentShader:V.meshphysical_frag},toon:{uniforms:Et([H.common,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.gradientmap,H.fog,H.lights,{emissive:{value:new B(0)}}]),vertexShader:V.meshtoon_vert,fragmentShader:V.meshtoon_frag},matcap:{uniforms:Et([H.common,H.bumpmap,H.normalmap,H.displacementmap,H.fog,{matcap:{value:null}}]),vertexShader:V.meshmatcap_vert,fragmentShader:V.meshmatcap_frag},points:{uniforms:Et([H.points,H.fog]),vertexShader:V.points_vert,fragmentShader:V.points_frag},dashed:{uniforms:Et([H.common,H.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:V.linedashed_vert,fragmentShader:V.linedashed_frag},depth:{uniforms:Et([H.common,H.displacementmap]),vertexShader:V.depth_vert,fragmentShader:V.depth_frag},normal:{uniforms:Et([H.common,H.bumpmap,H.normalmap,H.displacementmap,{opacity:{value:1}}]),vertexShader:V.meshnormal_vert,fragmentShader:V.meshnormal_frag},sprite:{uniforms:Et([H.sprite,H.fog]),vertexShader:V.sprite_vert,fragmentShader:V.sprite_frag},background:{uniforms:{uvTransform:{value:new St},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:V.background_vert,fragmentShader:V.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new St}},vertexShader:V.backgroundCube_vert,fragmentShader:V.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:V.cube_vert,fragmentShader:V.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:V.equirect_vert,fragmentShader:V.equirect_frag},distance:{uniforms:Et([H.common,H.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:V.distance_vert,fragmentShader:V.distance_frag},shadow:{uniforms:Et([H.lights,H.fog,{color:{value:new B(0)},opacity:{value:1}}]),vertexShader:V.shadow_vert,fragmentShader:V.shadow_frag}};Vt.physical={uniforms:Et([Vt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new St},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new St},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new St},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new St},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new St},sheen:{value:0},sheenColor:{value:new B(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new St},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new St},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new St},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new St},attenuationDistance:{value:0},attenuationColor:{value:new B(0)},specularColor:{value:new B(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new St},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new St},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new St}}]),vertexShader:V.meshphysical_vert,fragmentShader:V.meshphysical_frag};var Ht={r:0,b:0,g:0},Ut=new Le,Wt=new St;Wt.set(-1,0,0,0,1,0,0,0,1);function Gt(e,t,n,r,i,a){let o=new B(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new R(new P(1,1,1),new ae({name:`BackgroundCubeMaterial`,uniforms:yt(Vt.backgroundCube.uniforms),vertexShader:Vt.backgroundCube.vertexShader,fragmentShader:Vt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Ut.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Wt),l.material.toneMapped=fe.getTransfer(i.colorSpace)!==g,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new R(new jt(2,2),new ae({name:`BackgroundMaterial`,uniforms:yt(Vt.background.uniforms),vertexShader:Vt.background.vertexShader,fragmentShader:Vt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=fe.getTransfer(i.colorSpace)!==g,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function _(t,r){t.getRGB(Ht,Ie(e)),n.buffers.color.setClear(Ht.r,Ht.g,Ht.b,r,a)}function v(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:m,addToRenderList:h,dispose:v}}function Kt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function qt(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Jt(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(We(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&We(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Yt(e){let t=this,n=null,r=0,i=!1,a=!1,o=new d,s=new St,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Xt=4,Zt=6,Qt=20,$t=256,en=new Pe,tn=new B,nn=null,rn=0,an=0,on=!1,sn=new N,cn=new N,ln=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=sn}=i;nn=this._renderer.getRenderTarget(),rn=this._renderer.getActiveCubeFace(),an=this._renderer.getActiveMipmapLevel(),on=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gn(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hn(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(nn,rn,an),this._renderer.xr.enabled=on,e.scissorTest=!1,fn(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),nn=this._renderer.getRenderTarget(),rn=this._renderer.getActiveCubeFace(),an=this._renderer.getActiveMipmapLevel(),on=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:wt,minFilter:wt,generateMipmaps:!1,type:ee,format:ce,colorSpace:Ze,depthBuffer:!1},r=dn(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=dn(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=un(r)),this._blurMaterial=mn(r,e,t),this._ggxMaterial=pn(r,e,t)}return r}_compileMaterial(e){let t=new R(new ft,e);this._renderer.compile(t,en)}_sceneToCubeUV(e,t,n,r,i){let a=new pe(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(tn),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new R(new P,new z({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(tn),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;fn(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=gn()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=hn());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;fn(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,en)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-Xt?n-d+Xt:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,fn(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,en),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,fn(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,en)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];fn(t,3*l*(r>this._lodMax-Xt?r-this._lodMax+Xt:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,en)}};function un(e){let t=[],n=[],r=e,i=e-Xt+1+Zt;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?cn.set(1,r,n):e===1?cn.set(-n,1,-r):e===2?cn.set(-n,r,1):e===3?cn.set(-1,r,-n):e===4?cn.set(-n,-1,r):cn.set(n,r,-1),cn.toArray(l,(e*6+t)*3)}}let u=new ft;u.setAttribute(`position`,new F(c,3)),u.setAttribute(`outputDirection`,new F(l,3)),n.push(new R(u,null)),r>Xt&&r--}return{lodMeshes:n,sizeLods:t}}function dn(e,t,n){let r=new Ct(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function fn(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function pn(e,t,n){return new ae({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:$t,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:_n(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function mn(e,t,n){return new ae({name:`SphericalGaussianBlur`,defines:{SAMPLES:Qt,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:_n(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function hn(){return new ae({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:_n(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function gn(){return new ae({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:_n(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function _n(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var vn=class extends Ct{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new h(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new P(5,5,5),i=new ae({name:`CubemapFromEquirect`,uniforms:yt(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new R(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=wt),new At(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function yn(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new vn(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new ln(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new ln(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function bn(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&mt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function xn(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function u(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?be:l)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function d(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&u(e)}else u(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:d}}function Sn(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Cn(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ut(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function wn(e,t,n){let r=new WeakMap,i=new a;function o(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new et(h,p,m,u);g.type=C,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Te(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:o}}function Tn(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var En={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Dn(e,t,n,r,i,a){let o=new Ct(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new ft;l.setAttribute(`position`,new ye([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new ye([0,2,0,0,2,0],2));let u=new pt({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new R(l,u),f=new Pe(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new Ct(t,n,{type:ee,depthBuffer:!1,stencilBuffer:!1}),c=new Ct(t,n,{type:ee,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},fe.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=En[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var On=new y,kn=new ne(1,1),An=new et,jn=new ie,Mn=new h,Nn=[],Pn=[],Fn=new Float32Array(16),In=new Float32Array(9),Ln=new Float32Array(4);function Rn(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Nn[i];if(a===void 0&&(a=new Float32Array(i),Nn[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function zn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Bn(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Vn(e,t){let n=Pn[t];n===void 0&&(n=new Int32Array(t),Pn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Hn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Un(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(zn(n,t))return;e.uniform2fv(this.addr,t),Bn(n,t)}}function Wn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(zn(n,t))return;e.uniform3fv(this.addr,t),Bn(n,t)}}function Gn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(zn(n,t))return;e.uniform4fv(this.addr,t),Bn(n,t)}}function Kn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(zn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Bn(n,t)}else{if(zn(n,r))return;Ln.set(r),e.uniformMatrix2fv(this.addr,!1,Ln),Bn(n,r)}}function qn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(zn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Bn(n,t)}else{if(zn(n,r))return;In.set(r),e.uniformMatrix3fv(this.addr,!1,In),Bn(n,r)}}function Jn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(zn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Bn(n,t)}else{if(zn(n,r))return;Fn.set(r),e.uniformMatrix4fv(this.addr,!1,Fn),Bn(n,r)}}function Yn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Xn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(zn(n,t))return;e.uniform2iv(this.addr,t),Bn(n,t)}}function Zn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(zn(n,t))return;e.uniform3iv(this.addr,t),Bn(n,t)}}function Qn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(zn(n,t))return;e.uniform4iv(this.addr,t),Bn(n,t)}}function $n(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function er(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(zn(n,t))return;e.uniform2uiv(this.addr,t),Bn(n,t)}}function tr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(zn(n,t))return;e.uniform3uiv(this.addr,t),Bn(n,t)}}function nr(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(zn(n,t))return;e.uniform4uiv(this.addr,t),Bn(n,t)}}function rr(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(kn.compareFunction=n.isReversedDepthBuffer()?518:515,a=kn):a=On,n.setTexture2D(t||a,i)}function ir(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||jn,i)}function ar(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Mn,i)}function or(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||An,i)}function sr(e){switch(e){case 5126:return Hn;case 35664:return Un;case 35665:return Wn;case 35666:return Gn;case 35674:return Kn;case 35675:return qn;case 35676:return Jn;case 5124:case 35670:return Yn;case 35667:case 35671:return Xn;case 35668:case 35672:return Zn;case 35669:case 35673:return Qn;case 5125:return $n;case 36294:return er;case 36295:return tr;case 36296:return nr;case 35678:case 36198:case 36298:case 36306:case 35682:return rr;case 35679:case 36299:case 36307:return ir;case 35680:case 36300:case 36308:case 36293:return ar;case 36289:case 36303:case 36311:case 36292:return or}}function cr(e,t){e.uniform1fv(this.addr,t)}function lr(e,t){let n=Rn(t,this.size,2);e.uniform2fv(this.addr,n)}function ur(e,t){let n=Rn(t,this.size,3);e.uniform3fv(this.addr,n)}function dr(e,t){let n=Rn(t,this.size,4);e.uniform4fv(this.addr,n)}function fr(e,t){let n=Rn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function pr(e,t){let n=Rn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function mr(e,t){let n=Rn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hr(e,t){e.uniform1iv(this.addr,t)}function gr(e,t){e.uniform2iv(this.addr,t)}function _r(e,t){e.uniform3iv(this.addr,t)}function vr(e,t){e.uniform4iv(this.addr,t)}function yr(e,t){e.uniform1uiv(this.addr,t)}function br(e,t){e.uniform2uiv(this.addr,t)}function xr(e,t){e.uniform3uiv(this.addr,t)}function Sr(e,t){e.uniform4uiv(this.addr,t)}function Cr(e,t,n){let r=this.cache,i=t.length,a=Vn(n,i);zn(r,a)||(e.uniform1iv(this.addr,a),Bn(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?kn:On;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function wr(e,t,n){let r=this.cache,i=t.length,a=Vn(n,i);zn(r,a)||(e.uniform1iv(this.addr,a),Bn(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||jn,a[e])}function Tr(e,t,n){let r=this.cache,i=t.length,a=Vn(n,i);zn(r,a)||(e.uniform1iv(this.addr,a),Bn(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Mn,a[e])}function Er(e,t,n){let r=this.cache,i=t.length,a=Vn(n,i);zn(r,a)||(e.uniform1iv(this.addr,a),Bn(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||An,a[e])}function Dr(e){switch(e){case 5126:return cr;case 35664:return lr;case 35665:return ur;case 35666:return dr;case 35674:return fr;case 35675:return pr;case 35676:return mr;case 5124:case 35670:return hr;case 35667:case 35671:return gr;case 35668:case 35672:return _r;case 35669:case 35673:return vr;case 5125:return yr;case 36294:return br;case 36295:return xr;case 36296:return Sr;case 35678:case 36198:case 36298:case 36306:case 35682:return Cr;case 35679:case 36299:case 36307:return wr;case 35680:case 36300:case 36308:case 36293:return Tr;case 36289:case 36303:case 36311:case 36292:return Er}}var Or=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=sr(t.type)}},kr=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Dr(t.type)}},Ar=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},jr=/(\w+)(\])?(\[|\.)?/g;function Mr(e,t){e.seq.push(t),e.map[t.id]=t}function Nr(e,t,n){let r=e.name,i=r.length;for(jr.lastIndex=0;;){let a=jr.exec(r),o=jr.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Mr(n,l===void 0?new Or(s,e,t):new kr(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Ar(s),Mr(n,e)),n=e}}}var Pr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Nr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Fr(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Ir=37297,Lr=0;function Rr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var zr=new St;function Br(e){fe._getMatrix(zr,fe.workingColorSpace,e);let t=`mat3( ${zr.elements.map(e=>e.toFixed(4))} )`;switch(fe.getTransfer(e)){case je:return[t,`LinearTransferOETF`];case g:return[t,`sRGBTransferOETF`];default:return We(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Vr(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Rr(e.getShaderSource(t),r)}return i}function Hr(e,t){let n=Br(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var Ur={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Wr(e,t){let n=Ur[t];return n===void 0?(We(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Gr=new N;function Kr(){return fe.getLuminanceCoefficients(Gr),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Gr.x.toFixed(4)}, ${Gr.y.toFixed(4)}, ${Gr.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function qr(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Xr).join(`
`)}function Jr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Yr(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Xr(e){return e!==``}function Zr(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Qr(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var $r=/^[ \t]*#include +<([\w\d./]+)>/gm;function ei(e){return e.replace($r,ni)}var ti=new Map;function ni(e,t){let n=V[t];if(n===void 0){let e=ti.get(t);if(e!==void 0)n=V[e],We(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return ei(n)}var ri=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ii(e){return e.replace(ri,ai)}function ai(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function oi(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var si={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function ci(e){return si[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var li={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function ui(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:li[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var di={302:`ENVMAP_MODE_REFRACTION`};function fi(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:di[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var pi={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function mi(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:pi[e.combine]||`ENVMAP_BLENDING_NONE`}function hi(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function gi(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=ci(n),l=ui(n),u=fi(n),d=mi(n),f=hi(n),p=qr(n),m=Jr(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Xr).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Xr).join(`
`),_.length>0&&(_+=`
`)):(g=[oi(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Xr).join(`
`),_=[oi(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:V.tonemapping_pars_fragment,n.toneMapping===0?``:Wr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,V.colorspace_pars_fragment,Hr(`linearToOutputTexel`,n.outputColorSpace),Kr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Xr).join(`
`)),o=ei(o),o=Zr(o,n),o=Qr(o,n),s=ei(s),s=Zr(s,n),s=Qr(s,n),o=ii(o),s=ii(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=Fr(i,i.VERTEX_SHADER,y),S=Fr(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=Vr(i,x,`vertex`),n=Vr(i,S,`fragment`);ut(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):We(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new Pr(i,h),T=Yr(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,Ir)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Lr++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var _i=0,vi=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new yi(e),t.set(e,n)),n}},yi=class{constructor(e){this.id=_i++,this.code=e,this.usedTimes=0}};function bi(e){return e===1030||e===37490||e===36285}function xi(e,t,n,r,i,a){let o=new we,s=new vi,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&We(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,ee,k;if(C){let e=Vt[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),ee=e.id,k=t.id}let A=e.getRenderTarget(),te=e.state.buffers.depth.getReversed(),j=h.isInstancedMesh===!0,ne=h.isBatchedMesh===!0,re=!!i.map,ie=!!i.matcap,ae=!!x,M=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,N=!!i.emissiveMap,ue=!!i.metalnessMap,de=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=pe&&!!i.anisotropyMap,xe=me&&!!i.clearcoatMap,Se=me&&!!i.clearcoatNormalMap,Ce=me&&!!i.clearcoatRoughnessMap,we=_e&&!!i.iridescenceMap,Te=_e&&!!i.iridescenceThicknessMap,Ee=ve&&!!i.sheenColorMap,De=ve&&!!i.sheenRoughnessMap,Oe=!!i.specularMap,ke=!!i.specularColorMap,Ae=!!i.specularIntensityMap,je=ye&&!!i.transmissionMap,Me=ye&&!!i.thicknessMap,Ne=!!i.gradientMap,Pe=!!i.alphaMap,Fe=i.alphaTest>0,Ie=!!i.alphaHash,Le=!!i.extensions,P=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(P=e.toneMapping);let Re={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:ee,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:ne,batchingColor:ne&&h._colorsTexture!==null,instancing:j,instancingColor:j&&h.instanceColor!==null,instancingMorph:j&&h.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:fe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:re,matcap:ie,envMap:ae,envMapMode:ae&&x.mapping,envMapCubeUVHeight:S,aoMap:M,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:N,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&bi(i.normalMap.format),metalnessMap:ue,roughnessMap:de,anisotropy:pe,anisotropyMap:be,clearcoat:me,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:we,iridescenceThicknessMap:Te,sheen:ve,sheenColorMap:Ee,sheenRoughnessMap:De,specularMap:Oe,specularColorMap:ke,specularIntensityMap:Ae,transmission:ye,transmissionMap:je,thicknessMap:Me,gradientMap:Ne,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Pe,alphaTest:Fe,alphaHash:Ie,combine:i.combine,mapUv:re&&m(i.map.channel),aoMapUv:M&&m(i.aoMap.channel),lightMapUv:oe&&m(i.lightMap.channel),bumpMapUv:se&&m(i.bumpMap.channel),normalMapUv:ce&&m(i.normalMap.channel),displacementMapUv:le&&m(i.displacementMap.channel),emissiveMapUv:N&&m(i.emissiveMap.channel),metalnessMapUv:ue&&m(i.metalnessMap.channel),roughnessMapUv:de&&m(i.roughnessMap.channel),anisotropyMapUv:be&&m(i.anisotropyMap.channel),clearcoatMapUv:xe&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:De&&m(i.sheenRoughnessMap.channel),specularMapUv:Oe&&m(i.specularMap.channel),specularColorMapUv:ke&&m(i.specularColorMap.channel),specularIntensityMapUv:Ae&&m(i.specularIntensityMap.channel),transmissionMapUv:je&&m(i.transmissionMap.channel),thicknessMapUv:Me&&m(i.thicknessMap.channel),alphaMapUv:Pe&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ce||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(re||Pe),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:te,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:P,decodeVideoTexture:re&&i.map.isVideoTexture===!0&&fe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:N&&i.emissiveMap.isVideoTexture===!0&&fe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Le&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Le&&i.extensions.multiDraw===!0||ne)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Re.vertexUv1s=c.has(1),Re.vertexUv2s=c.has(2),Re.vertexUv3s=c.has(3),c.clear(),Re}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=Vt[t];n=w.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new gi(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Si(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ci(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function wi(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ti(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ci),r.length>1&&r.sort(t||wi),i.length>1&&i.sort(t||wi)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Ei(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Ti,e.set(t,[i])):n>=r.length?(i=new Ti,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Di(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new N,color:new B};break;case`SpotLight`:n={position:new N,direction:new N,color:new B,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new N,color:new B,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new N,skyColor:new B,groundColor:new B};break;case`RectAreaLight`:n={color:new B,position:new N,halfWidth:new N,halfHeight:new N}}return e[t.id]=n,n}}}function Oi(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ki=0;function Ai(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ji(e){let t=new Di,n=Oi(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new N);let i=new N,a=new Le,o=new Le;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Ai);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=H.LTC_FLOAT_1,r.rectAreaLTC2=H.LTC_FLOAT_2):(r.rectAreaLTC1=H.LTC_HALF_1,r.rectAreaLTC2=H.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ki++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Mi(e){let t=new ji(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function Ni(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Mi(e),t.set(n,[a])):r>=i.length?(a=new Mi(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Pi=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Fi=`uniform sampler2D shadow_pass;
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
}`,Ii=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],Li=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],Ri=new Le,zi=new N,Bi=new N;function Vi(e,t,n){let r=new _e,i=new Te,o=new Te,s=new a,c=new Be,l=new Ge,u={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new ae({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Te},radius:{value:4}},vertexShader:Pi,fragmentShader:Fi}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new ft;h.setAttribute(`position`,new F(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new R(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,a){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;this.type===2&&(We(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],u=l.shadow;if(u===void 0){We(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(u.autoUpdate===!1&&u.needsUpdate===!1)continue;i.copy(u.mapSize);let m=u.getFrameExtents();i.multiply(m),o.copy(u.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(o.x=Math.floor(d/m.x),i.x=o.x*m.x,u.mapSize.x=o.x),i.y>d&&(o.y=Math.floor(d/m.y),i.y=o.y*m.y,u.mapSize.y=o.y));let h=e.state.buffers.depth.getReversed();if(u.camera._reversedDepth=h,u.map===null||p===!0){if(u.map!==null&&(u.map.depthTexture!==null&&(u.map.depthTexture.dispose(),u.map.depthTexture=null),u.map.dispose()),this.type===3){if(l.isPointLight){We(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}u.map=new Ct(i.x,i.y,{format:Re,type:ee,minFilter:wt,magFilter:wt,generateMipmaps:!1}),u.map.texture.name=l.name+`.shadowMap`,u.map.depthTexture=new ne(i.x,i.y,C),u.map.depthTexture.name=l.name+`.shadowMapDepth`,u.map.depthTexture.format=Qe,u.map.depthTexture.compareFunction=null,u.map.depthTexture.minFilter=L,u.map.depthTexture.magFilter=L}else l.isPointLight?(u.map=new vn(i.x),u.map.depthTexture=new me(i.x,_t)):(u.map=new Ct(i.x,i.y),u.map.depthTexture=new ne(i.x,i.y,_t)),u.map.depthTexture.name=l.name+`.shadowMap`,u.map.depthTexture.format=Qe,this.type===1?(u.map.depthTexture.compareFunction=h?518:515,u.map.depthTexture.minFilter=wt,u.map.depthTexture.magFilter=wt):(u.map.depthTexture.compareFunction=null,u.map.depthTexture.minFilter=L,u.map.depthTexture.magFilter=L);u.camera.updateProjectionMatrix()}u.map.isWebGLCubeRenderTarget!==!0&&(u.map.width!==i.x||u.map.height!==i.y)&&u.map.setSize(i.x,i.y);let g=u.map.isWebGLCubeRenderTarget?6:u.getViewportCount();l.isPointLight!==!0&&u.updateMatrices(l,a);for(let t=0;t<g;t++){let i=u.getCamera(t);if(l.isPointLight){let e=u.camera,n=u.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),zi.setFromMatrixPosition(l.matrixWorld),e.position.copy(zi),Bi.copy(e.position),Bi.add(Ii[t]),e.up.copy(Li[t]),e.lookAt(Bi),e.updateMatrixWorld(),n.makeTranslation(-zi.x,-zi.y,-zi.z),Ri.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),u._frustum.setFromProjectionMatrix(Ri,e.coordinateSystem,e.reversedDepth)}if(u.map.isWebGLCubeRenderTarget)e.setRenderTarget(u.map,t),e.clear();else{t===0&&(e.setRenderTarget(u.map),e.clear());let n=u.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),f.viewport(s)}r=u.getFrustum(t),x(n,a,i,l,this.type)}u.isPointLightShadow!==!0&&this.type===3&&y(u,a),u.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,u)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null?n.mapPass=new Ct(i.x,i.y,{format:Re,type:ee}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),p.uniforms.shadow_pass.value=n.map.depthTexture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=b(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in u){let n=u[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Hi(e,t){function n(){let t=!1,n=new a,r=null,i=new a(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?de(e.DEPTH_TEST):fe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Pt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?de(e.STENCIL_TEST):fe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let o=new n,s=new r,c=new i,l=new WeakMap,u=new WeakMap,d={},f={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new B(0,0,0),E=0,D=!1,O=null,ee=null,k=null,A=null,te=null,j=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ne=!1,re=0,ie=e.getParameter(e.VERSION);ie.indexOf(`WebGL`)===-1?ie.indexOf(`OpenGL ES`)!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(ie)[1]),ne=re>=2):(re=parseFloat(/^WebGL (\d)/.exec(ie)[1]),ne=re>=1);let ae=null,M={},oe=e.getParameter(e.SCISSOR_BOX),se=e.getParameter(e.VIEWPORT),ce=new a().fromArray(oe),le=new a().fromArray(se);function N(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ue={};ue[e.TEXTURE_2D]=N(e.TEXTURE_2D,e.TEXTURE_2D,1),ue[e.TEXTURE_CUBE_MAP]=N(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[e.TEXTURE_2D_ARRAY]=N(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ue[e.TEXTURE_3D]=N(e.TEXTURE_3D,e.TEXTURE_3D,1,1),o.setClear(0,0,0,1),s.setClear(1),c.setClear(0),de(e.DEPTH_TEST),s.setFunc(3),be(!1),xe(1),de(e.CULL_FACE),ve(0);function de(t){d[t]!==!0&&(e.enable(t),d[t]=!0)}function fe(t){d[t]!==!1&&(e.disable(t),d[t]=!1)}function pe(t,n){return p[t]!==n&&(e.bindFramebuffer(t,n),p[t]=n,t===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=n),!0)}function me(t,n){let r=h,i=!1;if(t){r=m.get(n),r===void 0&&(r=[],m.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function he(t){return g!==t&&(e.useProgram(t),g=t,!0)}let ge={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ge[103]=e.MIN,ge[104]=e.MAX;let _e={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ve(t,n,r,i,a,o,s,c,l,u){if(t===0)_===!0&&(fe(e.BLEND),_=!1);else if(_===!1&&(de(e.BLEND),_=!0),t!==5){if(t!==v||u!==D){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ut(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ut(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ut(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ut(`WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,v=t,D=u}}else a||=n,o||=r,s||=i,(n!==y||a!==S)&&(e.blendEquationSeparate(ge[n],ge[a]),y=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(_e[r],_e[i],_e[o],_e[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),v=t,D=!1}function ye(t,n){t.side===2?fe(e.CULL_FACE):de(e.CULL_FACE);let r=t.side===1;n&&(r=!r),be(r),t.blending===1&&t.transparent===!1?ve(0):ve(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),s.setFunc(t.depthFunc),s.setTest(t.depthTest),s.setMask(t.depthWrite),o.setMask(t.colorWrite);let i=t.stencilWrite;c.setTest(i),i&&(c.setMask(t.stencilWriteMask),c.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),c.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?de(e.SAMPLE_ALPHA_TO_COVERAGE):fe(e.SAMPLE_ALPHA_TO_COVERAGE)}function be(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function xe(t){t===0?fe(e.CULL_FACE):(de(e.CULL_FACE),t!==ee&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),ee=t}function Se(t){t!==k&&(ne&&e.lineWidth(t),k=t)}function Ce(t,n,r){t?(de(e.POLYGON_OFFSET_FILL),(A!==n||te!==r)&&(A=n,te=r,s.getReversed()&&(n=-n),e.polygonOffset(n,r))):fe(e.POLYGON_OFFSET_FILL)}function we(t){t?de(e.SCISSOR_TEST):fe(e.SCISSOR_TEST)}function Te(t){t===void 0&&(t=e.TEXTURE0+j-1),ae!==t&&(e.activeTexture(t),ae=t)}function Ee(t,n,r){r===void 0&&(r=ae===null?e.TEXTURE0+j-1:ae);let i=M[r];i===void 0&&(i={type:void 0,texture:void 0},M[r]=i),(i.type!==t||i.texture!==n)&&(ae!==r&&(e.activeTexture(r),ae=r),e.bindTexture(t,n||ue[t]),i.type=t,i.texture=n)}function De(){let t=M[ae];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Oe(){try{e.compressedTexImage2D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function ke(){try{e.compressedTexImage3D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Ae(){try{e.texSubImage2D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function je(){try{e.texSubImage3D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Me(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Ne(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Pe(){try{e.texStorage2D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Fe(){try{e.texStorage3D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Ie(){try{e.texImage2D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function Le(){try{e.texImage3D(...arguments)}catch(e){ut(`WebGLState:`,e)}}function P(t){return f[t]===void 0?e.getParameter(t):f[t]}function Re(t,n){f[t]!==n&&(e.pixelStorei(t,n),f[t]=n)}function ze(t){ce.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ce.copy(t))}function Be(t){le.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),le.copy(t))}function Ve(t,n){let r=u.get(n);r===void 0&&(r=new WeakMap,u.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function He(t,n){let r=u.get(n).get(t);l.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),l.set(n,r))}function F(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),s.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),d={},f={},ae=null,M={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new B(0,0,0),E=0,D=!1,O=null,ee=null,k=null,A=null,te=null,ce.set(0,0,e.canvas.width,e.canvas.height),le.set(0,0,e.canvas.width,e.canvas.height),o.reset(),s.reset(),c.reset()}return{buffers:{color:o,depth:s,stencil:c},enable:de,disable:fe,bindFramebuffer:pe,drawBuffers:me,useProgram:he,setBlending:ve,setMaterial:ye,setFlipSided:be,setCullFace:xe,setLineWidth:Se,setPolygonOffset:Ce,setScissorTest:we,activeTexture:Te,bindTexture:Ee,unbindTexture:De,compressedTexImage2D:Oe,compressedTexImage3D:ke,texImage2D:Ie,texImage3D:Le,pixelStorei:Re,getParameter:P,updateUBOMapping:Ve,uniformBlockBinding:He,texStorage2D:Pe,texStorage3D:Fe,texSubImage2D:Ae,texSubImage3D:je,compressedTexSubImage2D:Me,compressedTexSubImage3D:Ne,scissor:ze,viewport:Be,reset:F}}function Ui(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Te,u=new WeakMap,d=new Set,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):Ae(`canvas`)}function g(e,t,n){let r=1,i=Ne(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),We(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&We(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(t){e.generateMipmap(t)}function y(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function b(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];We(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||We(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?je:fe.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function x(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,We(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function S(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&u.delete(t),t.isHTMLTexture&&d.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function ee(){O=0}function k(){return O}function A(e){O=e}function j(){let e=O;return e>=i.maxTextures&&We(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),O+=1,e}function ne(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function re(t,i){let a=r.get(t);if(t.isVideoTexture&&ke(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)We(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)We(`WebGLRenderer: Texture marked for update but image is incomplete`);else{pe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ie(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?pe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function ae(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?pe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function M(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?me(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let oe={[Ot]:e.REPEAT,[Nt]:e.CLAMP_TO_EDGE,[Je]:e.MIRRORED_REPEAT},se={[L]:e.NEAREST,[kt]:e.NEAREST_MIPMAP_NEAREST,[Oe]:e.NEAREST_MIPMAP_LINEAR,[wt]:e.LINEAR,[bt]:e.LINEAR_MIPMAP_NEAREST,[ct]:e.LINEAR_MIPMAP_LINEAR},ce={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function le(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&We(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,oe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,oe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,oe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,se[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,se[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ce[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function N(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ne(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ue(e,t,n){return Math.floor(Math.floor(e/n)/t)}function de(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ue(n.start,r.width,4),c=ue(t.start,r.width,4);n.start<=i+1&&a===c&&ue(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function pe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=N(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=fe.getPrimaries(fe.workingColorSpace),r=o.colorSpace===``?null:fe.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=g(o.image,!1,i.maxTextureSize);t=Me(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=b(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);le(c,o);let h,y=o.mipmaps,C=o.isVideoTexture!==!0,w=f.__version===void 0||l===!0,T=u.dataReady,E=S(o,t);if(o.isDepthTexture)m=x(o.format===te,o.type),w&&(C?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(y.length>0){C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else C?(w&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&de(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){C&&w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,y[0].width,y[0].height,t.depth);for(let i=0,a=y.length;i<a;i++)if(h=y[i],o.format!==1023){if(r!==null){if(C){if(T){if(o.layerUpdates.size>0){let t=xt(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else We(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else C?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],o.format===1023?C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?We(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):C?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(C){if(w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=xt(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)C?(w&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(w){if(C)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(y.length>0){if(C&&w){let t=Ne(y[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(C){if(w){let r=Ne(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);_(o)&&v(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function me(t,o,s){if(o.image.length!==6)return;let c=N(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=fe.getPrimaries(fe.workingColorSpace),r=o.colorSpace===``?null:fe.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Me(o,m[e]);let h=m[0],y=a.convert(o.format,o.colorSpace),x=a.convert(o.type),C=b(o.internalFormat,y,x,o.normalized,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=S(o,h);le(e.TEXTURE_CUBE_MAP,o);let O;if(f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,y,x,i.data):y===null?We(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=Ne(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,y,x,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,y,x,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,y,x,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,y,x,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,y,x,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,y,x,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,y,x,i.image[t])}}}_(o)&&v(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function he(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),De(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Ee(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ge(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=x(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;De(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ee(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ee(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,c,l,o.normalized,o.colorSpace);De(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ee(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ee(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function _e(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,(!l.__webglTexture||i.depthTexture.image.width!==i.width||i.depthTexture.image.height!==i.height)&&(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,C)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),le(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else re(i.depthTexture,0);let u=l.__webglTexture,d=Ee(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)De(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)De(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ve(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)_e(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?_e(i.__webglFramebuffer[0],t,0):_e(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ge(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ge(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,i){let a=r.get(t);n!==void 0&&he(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ve(t)}function be(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,w);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&De(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=b(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Ee(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ge(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),le(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)he(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else he(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);_(i)&&v(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),le(c,a),he(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),_(a)&&v(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),le(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)he(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else he(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);_(i)&&v(r),n.unbindTexture()}t.depthBuffer&&ve(t)}function xe(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(_(a)){let t=y(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),v(t),n.unbindTexture()}}}let Se=[],Ce=[];function we(t){if(t.samples>0){if(De(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Se.length=0,Ce.length=0,Se.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(Se.push(l),Ce.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Ce)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Se))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Ee(e){return Math.min(i.maxSamples,e.samples)}function De(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ke(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function Me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(fe.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&We(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ut(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ne(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=j,this.resetTextureUnits=ee,this.getTextureUnits=k,this.setTextureUnits=A,this.setTexture2D=re,this.setTexture2DArray=ie,this.setTexture3D=ae,this.setTextureCube=M,this.rebindTextures=ye,this.setupRenderTarget=be,this.updateRenderTargetMipmap=xe,this.updateMultisampleRenderTarget=we,this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=he,this.useMultisampledRTT=De,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function Wi(e,t){function n(n,r=``){let i,a=fe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Gi=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ki=`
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

}`,qi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new It(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ae({vertexShader:Gi,fragmentShader:Ki,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new R(new jt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ji=class extends ue{constructor(e,t){super();let n=this,r=null,i=1,o=null,c=`local-floor`,l=1,u=null,d=null,f=null,p=null,m=null,h=null,g=typeof XRWebGLBinding<`u`,_=new qi,v={},y=t.getContextAttributes(),b=null,x=null,C=[],w=[],T=new Te,E=null,D=null,O=new pe;O.viewport=new a;let ee=new pe;ee.viewport=new a;let k=[O,ee],A=new nt,j=null,re=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new st,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new st,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new st,C[e]=t),t.getHandSpace()};function ie(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||o),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ae(){r.removeEventListener(`select`,ie),r.removeEventListener(`selectstart`,ie),r.removeEventListener(`selectend`,ie),r.removeEventListener(`squeeze`,ie),r.removeEventListener(`squeezestart`,ie),r.removeEventListener(`squeezeend`,ie),r.removeEventListener(`end`,ae),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}j=null,re=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(b),m=null,p=null,f=null,r=null,x=null,he.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),D!==null){let e=D.camera;e.fov=D.fov,e.zoom=D.zoom,e.updateProjectionMatrix(),D=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&We(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){c=e,n.isPresenting===!0&&We(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||o},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return p===null?m:p},this.getBinding=function(){return f===null&&g&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(a){if(r=a,r!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,ie),r.addEventListener(`selectstart`,ie),r.addEventListener(`selectend`,ie),r.addEventListener(`squeeze`,ie),r.addEventListener(`squeezestart`,ie),r.addEventListener(`squeezeend`,ie),r.addEventListener(`end`,ae),r.addEventListener(`inputsourceschange`,M),y.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?te:Qe,a=y.stencil?S:_t);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};f=this.getBinding(),p=f.createProjectionLayer(s),r.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),x=new Ct(p.textureWidth,p.textureHeight,{format:ce,type:ve,depthTexture:new ne(p.textureWidth,p.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};m=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),x=new Ct(m.framebufferWidth,m.framebufferHeight,{format:ce,type:ve,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),u=null,o=await r.requestReferenceSpace(c),he.setContext(r),he.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}let oe=new N,se=new N;function le(e,t,n){oe.setFromMatrixPosition(t.matrixWorld),se.setFromMatrixPosition(n.matrixWorld);let r=oe.distanceTo(se),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ue(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),A.near=ee.near=O.near=t,A.far=ee.far=O.far=n,(j!==A.near||re!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),j=A.near,re=A.far),A.layers.mask=e.layers.mask|6,O.layers.mask=A.layers.mask&-5,ee.layers.mask=A.layers.mask&-3;let i=e.parent,a=A.cameras;ue(A,i);for(let e=0;e<a.length;e++)ue(a[e],i);a.length===2?le(A,O,ee):A.projectionMatrix.copy(O.projectionMatrix),D===null&&e.isPerspectiveCamera&&(D={camera:e,fov:e.fov,zoom:e.zoom}),de(e,A,i)};function de(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=s*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(p!==null||m!==null)return l},this.setFoveation=function(e){l=e,p!==null&&(p.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(A)},this.getCameraTexture=function(e){return v[e]};let fe=null;function me(t,i){if(d=i.getViewerPose(u||o),h=i,d!==null){let t=d.views;m!==null&&(e.setRenderTargetFramebuffer(x,m.framebuffer),e.setRenderTarget(x));let i=!1;t.length!==A.cameras.length&&(A.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],o=null;if(m!==null)o=m.getViewport(r);else{let t=f.getViewSubImage(p,r);o=t.viewport,n===0&&(e.setRenderTargetTextures(x,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(x))}let s=k[n];s===void 0&&(s=new pe,s.layers.enable(n),s.viewport=new a,k[n]=s),s.matrix.fromArray(r.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.projectionMatrix.fromArray(r.projectionMatrix),s.projectionMatrixInverse.copy(s.projectionMatrix).invert(),s.viewport.set(o.x,o.y,o.width,o.height),n===0&&(A.matrix.copy(s.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),i===!0&&A.cameras.push(s)}let o=r.enabledFeatures;if(o&&o.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(o&&o.includes(`camera-access`)&&g){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new It,v[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,u||o)}fe&&fe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}let he=new zt;he.setAnimationLoop(me),this.setAnimationLoop=function(e){fe=e},this.dispose=function(){}}},Yi=new Le,Xi=new St;Xi.set(-1,0,0,0,1,0,0,0,1);function Zi(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Ie(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Yi.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Xi),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Qi(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return ut(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?We(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):We(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var $i=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ea=null;function ta(){return ea===null&&(ea=new o($i,16,16,Re,ee),ea.name=`DFG_LUT`,ea.minFilter=wt,ea.magFilter=wt,ea.wrapS=Nt,ea.wrapT=Nt,ea.generateMipmaps=!1,ea.needsUpdate=!0),ea}var na=class{constructor(e={}){let{canvas:t=Xe(),context:n=null,depth:r=!0,stencil:i=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:p=ve}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);m=n.getContextAttributes().alpha}else m=o;let h=p,g=new Set([b,Ue,De]),_=new Set([ve,_t,xe,S,O,Ce]),v=new Uint32Array(4),y=new Int32Array(4),x=new N,C=null,w=null,T=[],E=[],D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let k=this,A=!1,te=null,j=null,ne=null,re=null;this._outputColorSpace=he;let ie=0,ae=0,M=null,oe=-1,se=null,ce=new a,le=new a,ue=null,de=new B(0),pe=0,me=t.width,ge=t.height,ye=1,be=null,Se=null,we=new a(0,0,me,ge),Te=new a(0,0,me,ge),Ee=!1,Oe=new _e,ke=!1,Ae=!1,je=new Le,Me=new N,Ne=new a,Pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Fe=!1;function Ie(){return M===null?ye:1}let P=n;function Re(e,n){return t.getContext(e,n)}let Be,He,F,Ge,I,L,Ke,qe,Je,Ye,Ze,Qe,$e,et,tt,nt,R,it,at,ot,st,lt,dt;try{let e={alpha:!0,depth:r,stencil:i,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,mt,!1),t.addEventListener(`webglcontextrestored`,ht,!1),t.addEventListener(`webglcontextcreationerror`,gt,!1),P===null){let t=`webgl2`;if(P=Re(t,e),P===null)throw Re(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ft()}catch(e){throw t.removeEventListener(`webglcontextlost`,mt,!1),t.removeEventListener(`webglcontextrestored`,ht,!1),t.removeEventListener(`webglcontextcreationerror`,gt,!1),ut(`WebGLRenderer: `+e.message),e}function ft(){Be=new bn(P),Be.init(),st=new Wi(P,Be),He=new Jt(P,Be,e,st),F=new Hi(P,Be),He.reversedDepthBuffer&&f&&F.buffers.depth.setReversed(!0),j=P.createFramebuffer(),ne=P.createFramebuffer(),re=P.createFramebuffer(),Ge=new Cn(P),I=new Si,L=new Ui(P,Be,F,I,He,st,Ge),Ke=new yn(k),qe=new Bt(P),lt=new Kt(P,qe),Je=new xn(P,qe,Ge,lt),Ye=new Tn(P,Je,qe,lt,Ge),it=new wn(P,He,L),tt=new Yt(I),Ze=new xi(k,Ke,Be,He,lt,tt),Qe=new Zi(k,I),$e=new Ei,et=new Ni(Be),R=new Gt(k,Ke,F,Ye,m,c),nt=new Vi(k,Ye,He),dt=new Qi(P,Ge,He,F),at=new qt(P,Be,Ge),ot=new Sn(P,Be,Ge),Ge.programs=Ze.programs,k.capabilities=He,k.extensions=Be,k.properties=I,k.renderLists=$e,k.shadowMap=nt,k.state=F,k.info=Ge}h!==1009&&(D=new Dn(h,t.width,t.height,s,r,i));let pt=new Ji(k,P);this.xr=pt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=Be.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Be.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ye},this.setPixelRatio=function(e){e!==void 0&&(ye=e,this.setSize(me,ge,!1))},this.getSize=function(e){return e.set(me,ge)},this.setSize=function(e,n,r=!0){pt.isPresenting?We(`WebGLRenderer: Can't change size while VR device is presenting.`):(me=e,ge=n,t.width=Math.floor(e*ye),t.height=Math.floor(n*ye),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(me*ye,ge*ye).floor()},this.setDrawingBufferSize=function(e,n,r){me=e,ge=n,ye=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(h===1009)ut(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){We(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}D.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ce)},this.getViewport=function(e){return e.copy(we)},this.setViewport=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),F.viewport(ce.copy(we).multiplyScalar(ye).round())},this.getScissor=function(e){return e.copy(Te)},this.setScissor=function(e,t,n,r){e.isVector4?Te.set(e.x,e.y,e.z,e.w):Te.set(e,t,n,r),F.scissor(le.copy(Te).multiplyScalar(ye).round())},this.getScissorTest=function(){return Ee},this.setScissorTest=function(e){F.setScissorTest(Ee=e)},this.setOpaqueSort=function(e){be=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(R.getClearColor())},this.setClearColor=function(){R.setClearColor(...arguments)},this.getClearAlpha=function(){return R.getClearAlpha()},this.setClearAlpha=function(){R.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=g.has(t)}if(e){let e=M.texture.type,t=_.has(e),n=R.getClearColor(),r=R.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(v[0]=i,v[1]=a,v[2]=o,v[3]=r,P.clearBufferuiv(P.COLOR,0,v)):(y[0]=i,y[1]=a,y[2]=o,y[3]=r,P.clearBufferiv(P.COLOR,0,y))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),te=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,mt,!1),t.removeEventListener(`webglcontextrestored`,ht,!1),t.removeEventListener(`webglcontextcreationerror`,gt,!1),R.dispose(),$e.dispose(),et.dispose(),I.dispose(),Ke.dispose(),Ye.dispose(),lt.dispose(),dt.dispose(),Ze.dispose(),pt.dispose(),pt.removeEventListener(`sessionstart`,Tt),pt.removeEventListener(`sessionend`,Et),z.stop()};function mt(e){e.preventDefault(),rt(`WebGLRenderer: Context Lost.`),A=!0}function ht(){rt(`WebGLRenderer: Context Restored.`),A=!1;let e=Ge.autoReset,t=nt.enabled,n=nt.autoUpdate,r=nt.needsUpdate,i=nt.type;ft(),Ge.autoReset=e,nt.enabled=t,nt.autoUpdate=n,nt.needsUpdate=r,nt.type=i}function gt(e){ut(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function vt(e){let t=e.target;t.removeEventListener(`dispose`,vt),yt(t)}function yt(e){bt(e),I.remove(e)}function bt(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){Ze.releaseProgram(e)}),e.isShaderMaterial&&Ze.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Pe);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=It(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Je.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;lt.setup(i,r,s,n,c);let h,g=at;if(c!==null&&(h=qe.get(c),g=ot,g.setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*Ie()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*Ie()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(Be.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?qe.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function xt(e,t,n,r){te!==null&&e.isNodeMaterial&&te.setObject(r,e),ke===!0&&tt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Mt(e,t,r),e.side=0,e.needsUpdate=!0,Mt(e,t,r),e.side=2):Mt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),te!==null&&te.renderStart(e,t,n),w=et.get(n),w.init(t),E.push(w),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),w.setupLights(),te!==null&&te.updateLights(w.state.lightsArray),Ae=this.localClippingEnabled,ke=tt.init(this.clippingPlanes,Ae),ke===!0&&tt.setGlobalState(this.clippingPlanes,t),te!==null&&nt.render(w.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];xt(o,n,t,e),r.add(o)}else xt(i,n,t,e),r.add(i)}}),w=E.pop(),te!==null&&te.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Be.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let St=null;function wt(e){St&&St(e)}function Tt(){z.stop()}function Et(){z.start()}let z=new zt;z.setAnimationLoop(wt),typeof self<`u`&&z.setContext(self),this.setAnimationLoop=function(e){St=e,pt.setAnimationLoop(e),e===null?z.stop():z.start()},pt.addEventListener(`sessionstart`,Tt),pt.addEventListener(`sessionend`,Et),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ut(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(A===!0)return;te!==null&&te.renderStart(e,t);let n=pt.enabled===!0&&pt.isPresenting===!0,r=D!==null&&(M===null||n)&&D.begin(k,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),pt.enabled===!0&&pt.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(pt.cameraAutoUpdate===!0&&pt.updateCamera(t),t=pt.getCamera()),e.isScene===!0&&e.onBeforeRender(k,e,t,M),w=et.get(e,E.length),w.init(t),w.state.textureUnits=L.getTextureUnits(),E.push(w),je.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),Oe.setFromProjectionMatrix(je,Ve,t.reversedDepth),Ae=this.localClippingEnabled,ke=tt.init(this.clippingPlanes,Ae),C=$e.get(e,T.length),C.init(),T.push(C),pt.enabled===!0&&pt.isPresenting===!0){let e=k.xr.getDepthSensingMesh();e!==null&&Dt(e,t,-1/0,k.sortObjects)}Dt(e,t,0,k.sortObjects),C.finish(),te!==null&&te.updateLights(w.state.lightsArray),k.sortObjects===!0&&C.sort(be,Se),Fe=pt.enabled===!1||pt.isPresenting===!1||pt.hasDepthSensing()===!1,Fe&&R.addToRenderList(C,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),ke===!0&&tt.beginShadows();let i=w.state.shadowsArray;if(nt.render(i,e,t),ke===!0&&tt.endShadows(),(r&&D.hasRenderPass())===!1){let n=C.opaque,r=C.transmissive;if(w.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];kt(n,r,e,a)}Fe&&R.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Ot(C,e,n,n.viewport)}}else r.length>0&&kt(n,r,e,t),Fe&&R.render(e),Ot(C,e,t)}M!==null&&ae===0&&(L.updateMultisampleRenderTarget(M),L.updateRenderTargetMipmap(M)),r&&D.end(k),e.isScene===!0&&e.onAfterRender(k,e,t),lt.resetDefaultState(),oe=-1,se=null,E.pop(),E.length>0?(w=E[E.length-1],L.setTextureUnits(w.state.textureUnits),ke===!0&&tt.setGlobalState(k.clippingPlanes,w.state.camera)):w=null,T.pop(),C=T.length>0?T[T.length-1]:null,te!==null&&te.renderEnd()};function Dt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)w.pushLightProbeGrid(e);else if(e.isLight)w.pushLight(e),e.castShadow&&w.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(Oe)){r&&Ne.setFromMatrixPosition(e.matrixWorld).applyMatrix4(je);let i=Ye.update(e),a=e.material;a.visible&&C.push(e,i,a,n,Ne.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(Oe))){let i=Ye.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ne.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ne.copy(e.boundingSphere.center)),Ne.applyMatrix4(e.matrixWorld).applyMatrix4(je)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&C.push(e,i,c,n,Ne.z,s,t)}}else a.visible&&C.push(e,i,a,n,Ne.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Dt(i[e],t,n,r)}function Ot(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;w.setupLightsView(n),ke===!0&&tt.setGlobalState(k.clippingPlanes,n),r&&F.viewport(ce.copy(r)),i.length>0&&At(i,t,n),a.length>0&&At(a,t,n),o.length>0&&At(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function kt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[r.id]===void 0){let e=Be.has(`EXT_color_buffer_half_float`)||Be.has(`EXT_color_buffer_float`);w.state.transmissionRenderTarget[r.id]=new Ct(1,1,{generateMipmaps:!0,type:e?ee:ve,minFilter:ct,samples:Math.max(4,He.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:fe.workingColorSpace})}let a=w.state.transmissionRenderTarget[r.id],o=r.viewport||ce;a.setSize(o.z*k.transmissionResolutionScale,o.w*k.transmissionResolutionScale);let s=k.getRenderTarget(),c=k.getActiveCubeFace(),l=k.getActiveMipmapLevel();k.setRenderTarget(a),k.getClearColor(de),pe=k.getClearAlpha(),pe<1&&k.setClearColor(16777215,.5),k.clear(),Fe&&R.render(n);let u=k.toneMapping;k.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),w.setupLightsView(r),ke===!0&&tt.setGlobalState(k.clippingPlanes,r),At(e,n,r),L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a),Be.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,jt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a))}k.setRenderTarget(s,c,l),k.setClearColor(de,pe),d!==void 0&&(r.viewport=d),k.toneMapping=u}function At(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&jt(o,t,n,s,l,c)}}function jt(e,t,n,r,i,a){te!==null&&i.isNodeMaterial&&te.setObject(e,i),e.onBeforeRender(k,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(k,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=2):k.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(k,t,n,r,i,a)}function Mt(e,t,n){t.isScene!==!0&&(t=Pe);let r=I.get(e),i=w.state.lights,a=w.state.shadowsArray,o=i.state.version,s=Ze.getParameters(e,i.state,a,t,n,w.state.lightProbeGridArray),c=Ze.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ke.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,vt),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Pt(e,s),d}else s.uniforms=Ze.getUniforms(e),te!==null&&e.isNodeMaterial&&te.build(e,n,s),e.onBeforeCompile(s,k),d=Ze.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=tt.uniform),Pt(e,s),r.needsLights=Rt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=w.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function Nt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Pr.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Pt(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Ft(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];x.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(x))return n}return null}function It(e,t,n,r,i){t.isScene!==!0&&(t=Pe),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?k.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:fe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ke.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=k.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),y=w.state.lights;if(ke===!0&&(Ae===!0||e!==se)){let t=e===se&&r.id===oe;tt.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==tt.numPlanes||v.numIntersection!==tt.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=w.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=Mt(r,t,i),te&&r.isNodeMaterial&&te.onUpdateProgram(r,x,v));let S=!1,C=!1,T=!1,E=x.getUniforms(),D=v.uniforms;if(F.useProgram(x.program)&&(S=!0,C=!0,T=!0),r.id!==oe&&(oe=r.id,C=!0),v.needsLights){let e=Ft(w.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||se!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(P,`projectionMatrix`,e.projectionMatrix),E.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(P,Me.setFromMatrixPosition(e.matrixWorld)),He.logarithmicDepthBuffer&&E.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),se!==e&&(se=e,C=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(P,`sunShadowMap`,y.state.sunShadowMap,L),y.state.directionalShadowMap.length>0&&E.setValue(P,`directionalShadowMap`,y.state.directionalShadowMap,L),y.state.spotShadowMap.length>0&&E.setValue(P,`spotShadowMap`,y.state.spotShadowMap,L),y.state.pointShadowMap.length>0&&E.setValue(P,`pointShadowMap`,y.state.pointShadowMap,L)),i.isSkinnedMesh){E.setOptional(P,i,`bindMatrix`),E.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(P,`boneTexture`,e.boneTexture,L))}i.isBatchedMesh&&(E.setOptional(P,i,`batchingTexture`),E.setValue(P,`batchingTexture`,i._matricesTexture,L),E.setOptional(P,i,`batchingIdTexture`),E.setValue(P,`batchingIdTexture`,i._indirectTexture,L),E.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(P,`batchingColorTexture`,i._colorsTexture,L));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&it.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=ta()),C){if(E.setValue(P,`toneMappingExposure`,k.toneMappingExposure),v.needsLights&&Lt(D,T),a&&r.fog===!0&&Qe.refreshFogUniforms(D,a),Qe.refreshMaterialUniforms(D,r,ye,ge,w.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;D.probesSH.value=e.texture,D.probesMin.value.copy(e.boundingBox.min),D.probesMax.value.copy(e.boundingBox.max),D.probesResolution.value.copy(e.resolution)}Pr.upload(P,Nt(v),D,L)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Pr.upload(P,Nt(v),D,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(P,`center`,i.center),E.setValue(P,`modelViewMatrix`,i.modelViewMatrix),E.setValue(P,`normalMatrix`,i.normalMatrix),E.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];dt.update(n,x),dt.bind(n,x)}}return x}function Lt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Rt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ie},this.getActiveMipmapLevel=function(){return ae},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,ie=t,ae=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),ce.copy(e.viewport),le.copy(e.scissor),ue=e.scissorTest,F.viewport(ce),F.scissor(le),F.setScissorTest(ue),oe=-1;return}if(o.__webglFramebuffer===void 0)L.setupRenderTarget(e);else if(o.__hasExternalTextures)L.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);L.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&L.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ce.copy(e.viewport),le.copy(e.scissor),ue=e.scissorTest}else ce.copy(we).multiplyScalar(ye).floor(),le.copy(Te).multiplyScalar(ye).floor(),ue=Ee;if(n!==0&&(r=j),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(ce),F.scissor(le),F.setScissorTest(ue),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}oe=-1};function V(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=He.textureFormatReadable(e.format),t.__typeReadable=He.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ut(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){F.bindFramebuffer(P.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=V(o);if(u.__formatReadable===!1){ut(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ut(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,st.convert(c),st.convert(l),a)}finally{let e=M===null?null:I.get(M).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){F.bindFramebuffer(P.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let d=V(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,st.convert(l),st.convert(u),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null);let p=M===null?null:I.get(M).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,p);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await ze(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(f),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;L.setTexture2D(e,0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=st.convert(t.format),_=st.convert(t.type),v;t.isData3DTexture?(L.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(L.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(L.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,o,s,f,p,o,s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,ne),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,re);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,o,s,f,p,o,s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&L.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){ie=0,ae=0,M=null,F.reset(),lt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Ve}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=fe._getDrawingBufferColorSpace(e),t.unpackColorSpace=fe._getUnpackColorSpace()}},U={hullLight:12568794,hullMid:10135231,hullDark:3884134,hullNavy:2304586,metal:7108240,rubber:1843251,glowBlue:3065343,glowOrange:16747039,neonPink:16727212,neonPurple:10181887,neonMint:4063173,neonYellow:16765503,teamBlue:3111935,teamRed:16726843,street:2764618,sidewalk:4936565,glass:8378623},ra=new Map;function ia(e,{rough:t=.62,metal:n=.12,map:r=null,flat:i=!0}={}){let a=`s:${e}:${t}:${n}:${r?.uuid??``}:${i}`;if(ra.has(a))return ra.get(a);let o=new at({color:e,roughness:t,metalness:n,flatShading:i,map:r});return ra.set(a,o),o}function aa(e,t=1.8){let n=`g:${e}:${t}`;if(ra.has(n))return ra.get(n);let r=new at({color:0,emissive:e,emissiveIntensity:t,roughness:1,metalness:0});return ra.set(n,r),r}function oa(e=U.glass,t=.18){let n=`gl:${e}:${t}`;if(ra.has(n))return ra.get(n);let r=new at({color:e,transparent:!0,opacity:t,roughness:.05,metalness:.3,depthWrite:!1,side:2});return ra.set(n,r),r}var sa=new Map;function ca(e,t,n,{repeat:r=!0}={}){if(sa.has(e))return sa.get(e);let i=document.createElement(`canvas`);i.width=i.height=t,n(i.getContext(`2d`),t);let a=new Ke(i);return a.colorSpace=he,a.anisotropy=4,r&&(a.wrapS=a.wrapT=Ot),sa.set(e,a),a}var la=e=>`#${e.toString(16).padStart(6,`0`)}`;function ua(e=U.hullLight,t=6121606){return ca(`hull:${e}:${t}`,256,(n,r)=>{n.fillStyle=la(e),n.fillRect(0,0,r,r),n.strokeStyle=la(t),n.lineWidth=4,n.strokeRect(2,2,r-4,r-4),n.lineWidth=2,n.beginPath(),n.moveTo(0,r*.5),n.lineTo(r,r*.5),n.stroke(),n.strokeRect(r*.08,r*.58,r*.3,r*.32),n.strokeRect(r*.62,r*.08,r*.3,r*.32),n.fillStyle=`rgba(0,0,0,0.06)`,n.fillRect(r*.62,r*.08,r*.3,r*.32)})}function da(e=6121348,t=3818080){return ca(`floor:${e}:${t}`,128,(n,r)=>{n.fillStyle=la(e),n.fillRect(0,0,r,r),n.strokeStyle=la(t),n.lineWidth=3,n.strokeRect(1.5,1.5,r-3,r-3),n.fillStyle=la(t);for(let e=0;e<4;e++)for(let t=0;t<4;t++)n.fillRect(r*.2+e*r*.2-2,r*.2+t*r*.2-2,4,4)})}function fa(){return ca(`street`,128,(e,t)=>{e.fillStyle=la(U.street),e.fillRect(0,0,t,t),e.strokeStyle=`rgba(120,140,220,0.18)`,e.lineWidth=2,e.strokeRect(1,1,t-2,t-2)})}function pa(e=U.hullNavy,t=16765562,n=1){return ca(`win:${e}:${t}:${n}`,128,(r,i)=>{r.fillStyle=la(e),r.fillRect(0,0,i,i);let a=n*9301,o=()=>(a=(a*9301+49297)%233280)/233280;for(let e=0;e<4;e++)for(let n=0;n<4;n++)r.fillStyle=o()<.55?la(t):`#1a1f38`,r.fillRect(n*32+7,e*32+9,18,14)})}function ma(){return ca(`hazard`,64,(e,t)=>{e.fillStyle=la(U.neonYellow),e.fillRect(0,0,t,t),e.fillStyle=`#20222e`;for(let n=-t;n<t*2;n+=16)e.beginPath(),e.moveTo(n,0),e.lineTo(n+8,0),e.lineTo(n+8-t,t),e.lineTo(n-t,t),e.fill()})}function ha(e,t,n,r,i=4){let a=e.attributes.uv,o=[[r,n],[r,n],[t,r],[t,r],[t,n],[t,n]];for(let e=0;e<6;e++){let[t,n]=o[e];for(let r=0;r<4;r++){let o=e*4+r;a.setXY(o,a.getX(o)*t/i,a.getY(o)*n/i)}}return a.needsUpdate=!0,e}function ga(e){e.updateMatrixWorld(!0);let t=new Map,n=[],r=new Map;e.traverse(r=>{if(r.userData.dynamic&&r!==e){n.push(r);return}if(!r.isMesh||n.some(e=>va(r,e)))return;let i=r.geometry.index?r.geometry.toNonIndexed():r.geometry.clone();for(let e of Object.keys(i.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&i.deleteAttribute(e);i.attributes.uv||i.setAttribute(`uv`,new F(new Float32Array(i.attributes.position.count*2),2)),i.applyMatrix4(r.matrixWorld);let a=t.get(r.material)??[];a.push({geo:i,breakable:_a(r,e)}),t.set(r.material,a)});let i=new x;i.name=`static-batch`;for(let[e,n]of t){let t=lt(n.map(e=>e.geo),!1),a=n.map(e=>e.geo.attributes.position.count);if(n.forEach(e=>e.geo.dispose()),!t)continue;let o=new R(t,e),s=0;n.forEach(({breakable:e},t)=>{e&&(r.has(e.collider)||r.set(e.collider,{...e,parts:[]}),r.get(e.collider).parts.push({mesh:o,start:s,count:a[t]})),s+=a[t]});let c=e.emissiveIntensity>0&&e.color?.getHex()===0;o.castShadow=!e.transparent&&!c,o.receiveShadow=!e.transparent&&!c,o.matrixAutoUpdate=!1,e.transparent&&(o.renderOrder=1),i.add(o)}for(let e of n)e.getWorldPosition(e.position),e.getWorldQuaternion(e.quaternion),i.add(e);return i.userData.breakables=[...r.values()],i}function _a(e,t){for(let n=e;n&&n!==t;n=n.parent)if(n.userData.breakable)return n.userData.breakable;return null}function va(e,t){for(let n=e.parent;n;n=n.parent)if(n===t)return!0;return!1}var ya=new z,ba=class{constructor(e){this.scene=e,this.hitObjects=[],this.decor=new x,this._updaters=[]}collider(e,t,n,r,i,a){let o=new R(new P(r,i,a),ya);return o.position.set(e,t,n),o.layers.set(1),o.updateMatrixWorld(),o.matrixAutoUpdate=!1,this.scene.add(o),this.hitObjects.push(o),o}place(e,t=0,n=0,r=0,i=0){return e.position.set(t,n,r),e.rotation.y=i,this.decor.add(e),e}cover(e,t,n,r,i,a,o,s=!1){let c=this.collider(t,n+a/2,r,i,a,o);return e.userData.breakable={collider:c,sloped:s},this.place(e,t,n,r)}onUpdate(e){this._updaters.push(e)}update(e){for(let t of this._updaters)t(e)}finish(){let e=ga(this.decor);this.scene.add(e),this.decor=e,this.breakables=e.userData.breakables}keyLight(e,t,n,r){let i=new oe(e,t);i.position.copy(n).multiplyScalar(80),i.castShadow=!0,i.shadow.mapSize.setScalar(1024);let a=i.shadow.camera;return a.left=a.bottom=-r,a.right=a.top=r,a.near=1,a.far=220,i.shadow.bias=-5e-4,i.shadow.normalBias=.04,this.scene.add(i,i.target),i}pointLight(e,t,n,r,i,a){let o=new ge(e,t,n,1.6);return o.position.set(r,i,a),this.scene.add(o),o}},xa=new N;function Sa(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;xa.copy(t),xa[r]=0,xa.normalize();let l=.5*o/(o+s),u=1-xa.angleTo(e)/c;return Math.sign(xa[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Ca=class e extends P{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new N,c=new N,l=new N(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new N,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Sa(m,c,`z`,`y`,i,n),f[a+1]=1-Sa(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Sa(m,c,`z`,`y`,i,n),f[a+1]=1-Sa(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Sa(m,c,`x`,`z`,i,e),f[a+1]=Sa(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Sa(m,c,`x`,`z`,i,e),f[a+1]=1-Sa(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Sa(m,c,`x`,`y`,i,e),f[a+1]=1-Sa(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Sa(m,c,`x`,`y`,i,e),f[a+1]=1-Sa(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function W(e,t,n,r=0,i=0,a=0,o=0,s=0,c=0){let l=new R(t,n);return l.position.set(r,i,a),l.rotation.set(o,s,c),e.add(l),l}var wa=new at({color:U.hullLight,roughness:.5,flatShading:!0,side:2}),G=(e,t,n)=>new P(e,t,n),Ta=(e,t,n,r=.06)=>new Ca(e,t,n,1,Math.min(r,e/2.2,t/2.2,n/2.2)),Ea=(e,t,n,r=8)=>new f(e,t,n,r);function Da(e,t,n,r,i,a=16777215){return{geo:ha(G(e,t,n),e,t,n,i),mat:ia(a,{map:r})}}function Oa(e,t,n,{style:r=`hull`,trim:i=U.glowBlue,trim2:a=null,seed:o=1}={}){let s=new x,{geo:c,mat:l}=Da(e,t,n,r===`facade`?pa(U.hullNavy,16765562,o):r===`hullDark`?ua(U.hullDark,2501704):r===`plain`?null:ua(),4,r===`plain`?U.hullMid:16777215);if(W(s,c,l,0,t/2,0),!i||t<.8)return s;let u=e>=n,d=u?e:n,f=u?n:e,p=ia(U.hullNavy),m=aa(i),h=aa(a??i);for(let e of[-1,1]){let n=e*(f/2+.02),r=(e,t,r)=>{let i=W(s,u?e(d,.04):e(.04,d),t,0,r,0);u?i.position.z=n:i.position.x=n};r((e,t)=>G(e,.3,t),p,.15),r((e,t)=>G(e,.06,t),m,.34),t>2.5&&r((e,t)=>G(e,.08,t),h,Math.min(t-.45,3.4))}return s}function ka(e,t,{kind:n=`floor`,thick:r=.2}={}){let i=new x,{geo:a,mat:o}=Da(e,r,t,n===`street`?fa():n===`ceiling`?ua(U.hullDark,2501704):n===`sidewalk`?da(U.sidewalk,3488858):da(),n===`street`||n===`ceiling`?4:2);return W(i,a,o,0,-r/2,0),i}function Aa(e,t=U.glowBlue,{alongX:n=!1,width:r=.12,height:i=.04,intensity:a=1.8}={}){let o=new x;return W(o,n?G(e,i,r):G(r,i,e),aa(t,a),0,i/2,0),o}function ja(e,t=U.glowBlue,n=.32){let r=new x;W(r,Ea(n,n*1.15,e,6),ia(U.hullMid),0,e/2,0),W(r,Ea(n*1.35,n*1.4,.3,6),ia(U.hullNavy),0,.15,0),W(r,Ea(n*1.3,n*1.3,.25,6),ia(U.hullNavy),0,e-.12,0);for(let i=1;i<e-.5;i+=2.5)W(r,Ea(n*1.08,n*1.08,.08,6),aa(t),0,i,0);return r}function Ma(e,t,n=.4,r=U.glowBlue){let i=new x,a=.35,o=n+.3,s=ia(U.hullDark);for(let n of[-1,1])W(i,Ta(a,t,o,.05),s,n*(e/2+a/2-.05),t/2,0),W(i,G(.06,t-.4,.06),aa(r),n*(e/2-.02),t/2,o/2),W(i,G(.06,t-.4,.06),aa(r),n*(e/2-.02),t/2,-o/2),W(i,G(.5,t-.1,.12),ia(U.hullLight),n*(e/2+.3),t/2,0);W(i,Ta(e+a*2,.4,o,.05),s,0,t+.1,0);for(let e=-1;e<=1;e++)for(let n of[o/2+.01,-o/2-.01])W(i,G(.28,.08,.02),aa(r===U.glowBlue?U.glowOrange:U.glowBlue),e*.4,t+.1,n,0,0,Math.PI/4*(e===0?0:-e));return i}function Na(e,t,n=U.glowBlue,{frameDepth:r=.5}={}){let i=new x,a=.22,o=ia(U.hullDark);W(i,G(e+a*2,a,r),o,0,-.22/2,0),W(i,G(e+a*2,a,r),o,0,t+a/2,0),W(i,G(a,t,r),o,-e/2-a/2,t/2,0),W(i,G(a,t,r),o,e/2+a/2,t/2,0);let s=Math.max(1,Math.round(e/3));for(let n=1;n<s;n++)W(i,G(.1,t,.12),o,-e/2+e*n/s,t/2,0);W(i,G(e,.05,.05),aa(n),0,.03,r/2+.02),W(i,G(e,.05,.05),aa(n),0,.03,-r/2-.02);let c=W(i,new jt(e,t),oa(),0,t/2,0);return c.userData.transparent=!0,i}function Pa(e,t,n,r,{trim:i=U.glowBlue,style:a=`hull`}={}){let o=new x,s=(e-r.w)/2,c=t-r.y-r.h,l=(e,t,n)=>{e.position.set(t,n,0),o.add(e)};s>.01&&(l(Oa(s,t,n,{style:a,trim:i}),-e/2+s/2,0),l(Oa(s,t,n,{style:a,trim:i}),e/2-s/2,0)),r.y>.01&&l(Oa(r.w,r.y,n,{style:a,trim:i}),0,0),c>.01&&l(Oa(r.w,c,n,{style:a,trim:null}),0,r.y+r.h);let u=Na(r.w,r.h,i,{frameDepth:n+.15});return u.position.y=r.y,o.add(u),o}function Fa(e,t,n,r=U.glowOrange){let i=new x;W(i,Ta(e,t,n,.08),ia(U.hullMid),0,t/2,0);let a=ia(U.hullNavy),o=Math.min(.12,t*.12);W(i,Ta(e+.04,o,n+.04,.03),a,0,o/2+.02,0),W(i,Ta(e+.04,o,n+.04,.03),a,0,t-o/2-.02,0);for(let r of[-1,1])for(let o of[-1,1])W(i,G(.08,t-.04,.08),a,r*(e/2-.02),t/2,o*(n/2-.02));let s=e>=n,c=(s?e:n)*.7;for(let a of[-1,1]){let o=W(i,s?G(c,.07,.03):G(.03,.07,c),aa(r),0,t*.55,0);s?o.position.z=a*(n/2+.02):o.position.x=a*(e/2+.02)}return W(i,G(e*.6,.03,n*.6),ia(U.hullLight),0,t+.01,0),i}function Ia(e,t,n){let r=new x,i=e>=n,a=i?e:n,o=i?n:e,s=new tt;s.moveTo(-o/2,0),s.lineTo(o/2,0),s.lineTo(o/2,t*.25),s.lineTo(o*.25,t),s.lineTo(-o*.25,t),s.lineTo(-o/2,t*.25),s.closePath();let l=new c(s,{depth:a,bevelEnabled:!1});l.translate(0,0,-a/2);let u=W(r,l,ia(U.hullLight),0,0,0);i&&(u.rotation.y=Math.PI/2);let d=ia(16777215,{map:ma()});return W(r,ha(G(i?a*.98:o*.86,.18,i?o*.86:a*.98),i?a:o,.18,i?o:a,.6),d,0,t*.42,0),r}function La(e,t=1,n=U.glowBlue){let r=new x,i=ia(U.hullDark),a=Math.max(2,Math.round(e/1.5)+1);for(let n=0;n<a;n++)W(r,G(.08,t,.08),i,-e/2+e*n/(a-1),t/2,0);return W(r,G(e,.08,.1),aa(n),0,t,0),W(r,G(e,.05,.05),i,0,t*.5,0),r}function Ra(e=U.glowBlue,t=4.3){let n=new x,r=ia(U.hullDark,{metal:.4});return W(n,Ea(.22,.3,.3,6),r,0,.15,0),W(n,Ea(.07,.09,t,6),r,0,t/2,0),W(n,G(.9,.1,.14),r,.4,t,0),W(n,Ea(.25,.18,.14,8),r,.8,t-.08,0),W(n,Ea(.2,.2,.04,8),aa(e,1.2),.8,t-.17,0),W(n,G(.04,t*.6,.04),aa(e,.7),.09,t*.45,0),n}function za(e=U.glowBlue){let t=new x;return W(t,Ta(.5,.22,.14,.04),ia(U.hullDark),0,0,0),W(t,G(.38,.1,.04),aa(e,3),0,0,.07),t}function Ba(e,{color:t=U.metal,glowColor:n=U.glowOrange,count:r=3}={}){let i=new x,a=ia(t,{metal:.5,rough:.4});for(let t=0;t<r;t++)W(i,Ea(.07,.07,e,6),a,0,t*.18,0,0,0,Math.PI/2);for(let t=-e/2+.6;t<e/2;t+=2.4)W(i,G(.12,r*.18+.05,.22),ia(U.hullDark),t,(r-1)*.09,0),W(i,G(.05,.05,.05),aa(n),t,(r-1)*.18+.1,.06);return i}function Va(e,t,n){let r=new x;return W(r,G(e,.06,t),ia(U.hullDark),0,.03,0),W(r,G(e-.3,.02,t-.3),ia(n,{rough:.4}),0,.07,0),W(r,G(e,.04,.12),aa(n),0,.08,t/2),W(r,G(e,.04,.12),aa(n),0,.08,-t/2),W(r,G(.12,.04,t),aa(n),e/2,.08,0),W(r,G(.12,.04,t),aa(n),-e/2,.08,0),W(r,new Ne(1.2,1.45,6),aa(n,2),0,.09,0,-Math.PI/2),r}function Ha(e,t=U.glowBlue,n=.12,r=1.8){let i=new x;return W(i,new de(e,n,4,24),aa(t,r),0,0,0,Math.PI/2),W(i,new de(e+n*2.2,n*.9,4,24),ia(U.hullDark),0,0,0,Math.PI/2),i}function Ua(e,t,n,r,{variant:i=0}={}){let a=new x,o=ia([U.hullNavy,3025490,2371663][i%3]);W(a,G(e,t,n),o,0,t/2,0);let s=e/2+.02;W(a,G(.04,t*.45,n*.55),aa(r,.6),s,t*.38,-n*.1),W(a,G(.04,2,.9),ia(U.hullLight),s,1,n*.32),W(a,G(.05,.05,.9),aa(r),s+.01,2.02,n*.32),W(a,G(.6,.06,n*.9),ia(i%2?U.hullLight:r,{rough:.5}),s+.28,t-.12,0,0,0,-.35),W(a,G(.05,.05,n*.9),aa(r),s+.56,t-.24,0),W(a,Ta(.2,.9,n*.62,.05),ia(U.rubber),0,t+.5,0);for(let e of[-1,1])W(a,G(.04,.6,n*.52),aa(r,2.6),e*.12,t+.5,0);W(a,G(.1,.1,n*.4),ia(U.hullDark),0,t+.03,0);for(let e of[-1,1])W(a,G(.12,t,.3),ia(U.hullDark),s,t/2,e*(n/2-.15)),W(a,G(.04,t*.8,.04),aa(r,1.8),s+.07,t/2,e*(n/2-.15));return a}function Wa(e,t,n,r,i,{seed:a=3}={}){let o=new x,{geo:s,mat:c}=Da(e,t,n,pa(U.hullNavy,16765562,a),4);W(o,s,c,0,t/2,0),W(o,G(e+.3,.3,n+.3),ia(U.hullDark),0,t+.15,0),W(o,G(e+.32,.06,n+.32),aa(U.glowBlue),0,t+.02,0);for(let[a,s,c]of[[-n/2-.12,r,Math.PI],[n/2+.12,i,0]])W(o,Ta(e*.74,t*.44,.2,.06),ia(U.rubber),0,t*.55,a,0,c),W(o,G(e*.66,t*.34,.04),aa(s,2.2),0,t*.55,a+Math.sign(a)*.11,0,c);return W(o,Ta(2,1,1.4,.08),ia(U.hullMid),-e*.25,t+.8,n*.2),W(o,Ta(1.4,.8,1.4,.08),ia(U.hullMid),e*.28,t+.7,-n*.25),W(o,Ea(.04,.06,3,5),ia(U.hullDark),e*.3,t+1.8,n*.3),W(o,new j(.12,6,4),aa(U.teamRed,3),e*.3,t+3.3,n*.3),W(o,new j(.9,8,4,0,Math.PI*2,0,Math.PI/3),wa,-e*.3,t+1.6,-n*.25,-.7,.4),o}function Ga(e,t,n,r=1,i=U.neonPink){let a=new x,{geo:o,mat:s}=Da(e,t,n,pa(1909312,10475775,r),4);return W(a,o,s,0,t/2,0),W(a,G(e*.7,2,n*.7),ia(U.hullDark),0,t+1,0),W(a,G(e+.1,.25,n+.1),aa(i,1.8),0,t-.6,0),a}function Ka(e=U.neonPink){let t=new x,n=new I(.75,2.3,3,8);n.rotateZ(Math.PI/2),n.scale(1,.62,1.15),W(t,n,ia(e,{rough:.35,metal:.3}),0,.9,0);let r=new j(.75,8,5,0,Math.PI*2,0,Math.PI/2);r.scale(1.4,.75,1),W(t,r,oa(10479871,.55),-.15,1.2,0),W(t,G(3.2,.08,1.7),aa(U.glowBlue,2.5),0,.45,0);for(let e of[-1,1])W(t,Ea(.28,.32,.5,8),ia(U.hullDark),1.5,.85,e*.75,0,0,Math.PI/2),W(t,Ea(.2,.2,.05,8),aa(U.glowOrange,3),1.77,.85,e*.75,0,0,Math.PI/2),W(t,G(.1,.12,.3),aa(16773824,3),-1.85,.9,e*.45);return t.userData.dynamic=!0,t}function qa(e,t=14){let n=new x,r=ia(U.hullLight);for(let i of[-1,1])W(n,Ta(.7,4.7,.9,.1),r,i*t/2,2.35,0),W(n,G(.08,4,.08),aa(e),i*(t/2-.37),2.2,.46),W(n,G(.08,4,.08),aa(e),i*(t/2-.37),2.2,-.46);return W(n,Ta(t+1.2,.7,1,.1),ia(U.hullDark),0,4.75,0),W(n,G(t-.4,.14,.06),aa(e,3),0,4.55,.52),W(n,G(t-.4,.14,.06),aa(e,3),0,4.55,-.52),n}var Ja=Object.assign({});function Ya(e){return Object.entries(Ja).find(([t])=>t.split(`/`).pop().startsWith(e))?.[1]??null}var Xa=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww; // always at the far plane
  }
`,Za=`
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
`,Qa={moon_city:{top:328719,horizon:1774144,nebulaA:6958041,nebulaB:16727194,stars:140,earth:{pos:[-170,120,-330],r:46}},space_station:{top:132112,horizon:398387,nebulaA:1920985,nebulaB:2345215,stars:170,earth:{pos:[320,-150,0],r:190},sun:[-350,160,260]}};function $a(e,t){let n=Qa[t],r=new x;r.name=`sky`;let i=Ya(t);if(i)new E().load(i,t=>{t.mapping=303,t.colorSpace=he,e.background=t});else{let e=new ae({vertexShader:Xa,fragmentShader:Za,uniforms:{uTop:{value:new B(n.top)},uHorizon:{value:new B(n.horizon)},uNebulaA:{value:new B(n.nebulaA)},uNebulaB:{value:new B(n.nebulaB)},uStarDensity:{value:n.stars}},side:1,depthWrite:!1}),t=new R(new j(450,32,16),e);t.renderOrder=-10,t.frustumCulled=!1,r.add(t)}return r.add(io(n.earth.r,n.earth.pos)),n.sun&&r.add(ao(n.sun)),t===`moon_city`&&r.add(oo()),e.add(r),{group:r,earthDir:new N(...n.earth.pos).normalize()}}function eo(){let e=document.createElement(`canvas`);e.width=512,e.height=256;let t=e.getContext(`2d`);t.fillStyle=`#1f6fd6`,t.fillRect(0,0,512,256);let n=7,r=()=>(n=n*16807%2147483647)/2147483647;for(let e=0;e<7;e++){let n=r()*512,i=50+r()*156;t.fillStyle=e%3==0?`#e8c46a`:`#3fbf5a`;for(let e=0;e<14;e++)t.beginPath(),t.ellipse(n+(r()-.5)*90,i+(r()-.5)*50,12+r()*26,8+r()*18,r()*3,0,Math.PI*2),t.fill()}t.fillStyle=`#f2f7ff`,t.fillRect(0,0,512,16),t.fillRect(0,240,512,16);let i=new Ke(e);return i.colorSpace=he,i}function to(){let e=document.createElement(`canvas`);e.width=512,e.height=256;let t=e.getContext(`2d`),n=11,r=()=>(n=n*16807%2147483647)/2147483647;t.fillStyle=`rgba(255,255,255,0.85)`;for(let e=0;e<70;e++)t.beginPath(),t.ellipse(r()*512,30+r()*196,20+r()*40,4+r()*6,0,0,Math.PI*2),t.fill();let i=new Ke(e);return i.colorSpace=he,i}var no=`
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.5);
    gl_FragColor = vec4(uColor * f * 2.0, f);
  }
`,ro=`
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalMatrix * normal;
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;function io(e,t){let n=new x;n.position.set(...t);let r=new R(new j(e,40,24),new at({map:eo(),roughness:.8,emissive:666214,emissiveIntensity:.35}));r.rotation.z=.4,n.add(r);let i=new R(new j(e*1.015,40,24),new at({map:to(),transparent:!0,depthWrite:!1,roughness:1}));i.rotation.z=.4,n.add(i);let a=new R(new j(e*1.12,40,24),new ae({vertexShader:ro,fragmentShader:no,uniforms:{uColor:{value:new B(5223679)}},transparent:!0,depthWrite:!1,blending:2,side:1}));return n.add(a),n.userData.update=e=>{r.rotation.y+=e*.01,i.rotation.y+=e*.014},n}function ao(e){let t=document.createElement(`canvas`);t.width=t.height=128;let n=t.getContext(`2d`),r=n.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,`rgba(255,255,240,1)`),r.addColorStop(.2,`rgba(255,230,170,0.9)`),r.addColorStop(1,`rgba(255,180,90,0)`),n.fillStyle=r,n.fillRect(0,0,128,128);let i=new Ke(t);i.colorSpace=he;let a=new re(new se({map:i,blending:2,depthWrite:!1,color:16777215}));return a.position.set(...e),a.scale.setScalar(110),a}function oo(){let e=new Ne(58,420,48,6);e.rotateX(-Math.PI/2);let t=e.attributes.position;for(let e=0;e<t.count;e++){let n=t.getX(e),r=t.getZ(e),i=Math.hypot(n,r),a=Math.sin(n*.03)*Math.cos(r*.025)*6+Math.sin(n*.011+r*.017)*14;t.setY(e,i<70?-.6:-.6+Math.max(0,a)*Math.min(1,(i-70)/80))}e.computeVertexNormals();let n=new R(e,new at({color:9407656,roughness:.95,flatShading:!0}));return n.receiveShadow=!0,n}var so=22,co=22,lo=14,uo=7,fo=4,po=18,mo=14,ho=12,go=5.5,_o=14,vo=10,yo=4,bo=.4,xo=class extends ba{constructor(e){super(e),this.moonGravity=null,this.zeroGZone={xMin:-11,xMax:so/2,zMin:-11,zMax:co/2},this.spawnPoint=new N(0,0,-33),this.dummyPositions=[[1.5,-16],[-1.5,-22],[-4,-4],[4,4],[0,-7],[0,7],[1.5,16],[-1.5,22],[17,3],[21,-3],[-17,-3],[-21,3]],this.healthPackPositions=[[0,-20],[0,20],[0,0],[18,0],[-18,0],[0,-30]],this.walkableZones=[{xMin:-11,xMax:11,zMin:-11,zMax:11},{xMin:-3.5,xMax:3.5,zMin:10,zMax:29},{xMin:-3.5,xMax:3.5,zMin:-29,zMax:-10},{xMin:10,xMax:25,zMin:-6,zMax:6},{xMin:-25,xMax:-10,zMin:-6,zMax:6},{xMin:-7,xMax:7,zMin:28,zMax:39},{xMin:-7,xMax:7,zMin:-39,zMax:-28}],this.calloutZones=[{name:`Hub`,xMin:-11,xMax:11,zMin:-11,zMax:11},{name:`North Corridor`,xMin:-3.5,xMax:3.5,zMin:10,zMax:29},{name:`South Corridor`,xMin:-3.5,xMax:3.5,zMin:-29,zMax:-10},{name:`East Bay`,xMin:10,xMax:25,zMin:-6,zMax:6},{name:`West Bay`,xMin:-25,xMax:-10,zMin:-6,zMax:6},{name:`North Gate`,xMin:-7,xMax:7,zMin:28,zMax:39},{name:`South Gate`,xMin:-7,xMax:7,zMin:-39,zMax:-28}],this._build()}_solid(e,t,n,r,i,a,o,s={}){let c=t-i/2;if(o===`cover`)return this.cover(Fa(r,i,a,s.accent??U.glowOrange),e,c,n,r,i,a);switch(this.collider(e,t,n,r,i,a),o){case`floor`:return this.place(ka(r,a,{kind:`floor`,thick:i}),e,t+i/2,n);case`ceil`:return this.place(ka(r,a,{kind:`ceiling`,thick:i}),e,t+i/2,n);default:return this.place(Oa(r,i,a,{style:`hull`,...s}),e,c,n)}}_windowWall(e,t,n,r,i,a,o,s={}){this.collider(e,n+i/2,t,o?r:bo,i,o?bo:r),this.place(Pa(r,i,bo,a,s),e,n,t,o?0:Math.PI/2)}_build(){let e=$a(this.scene,`space_station`),t=e.group.children.find(e=>e.userData.update);t&&this.onUpdate(e=>t.userData.update(e)),this._buildHub(),this._buildCorridor(1),this._buildCorridor(-1),this._buildSideRoom(1),this._buildSideRoom(-1),this._buildSpawn(1,U.glowOrange),this._buildSpawn(-1,U.teamBlue),this._buildDecor(),this._buildLights(e.earthDir),this.finish()}_buildHub(){this._solid(0,0,0,so,.2,co,`floor`),this._solid(0,14.15,0,so,.3,co,`ceil`);for(let e of[1,-1]){let t=e*11.2,n=15/2;this._solid(-7/2-n/2,lo/2,t,n,lo,bo,`wall`,{trim2:U.glowOrange}),this._solid(7.25,lo/2,t,n,lo,bo,`wall`,{trim2:U.glowOrange}),this._solid(0,9,t,uo,10,bo,`wall`,{trim:null}),this.place(Ma(uo,fo,bo,e>0?U.glowOrange:U.glowBlue),0,0,t)}for(let e of[1,-1]){let t=e*11.2;for(let e of[-1,1])this._windowWall(t,e*8.5,0,5,lo,{w:3.2,h:9,y:2.5},!1);this._windowWall(t,0,go,ho,8.5,{w:10.4,h:6,y:1.2},!1,{trim:U.glowOrange});let n=Ma(ho,go,bo,U.glowBlue);this.place(n,t,0,0,Math.PI/2)}for(let e of[-1,1])for(let t of[-1,1])this.collider(e*10.5,lo/2,t*10.5,.9,lo,.9),this.place(ja(lo,U.glowBlue,.45),e*10.5,0,t*10.5);this.collider(0,.9,0,5,1.8,5),this.place(Fa(5,1.8,5,U.glowBlue),0,0,0),this.place(Ha(1.6,U.neonMint,.14),0,1.86,0);let e=new x;e.userData.dynamic=!0;let t=Ha(6,U.glowBlue,.22,1.2),n=Ha(4.2,U.neonMint,.16,1.2);n.rotation.x=.25,e.add(t,n),this.place(e,0,12.4,0),this.onUpdate(e=>{t.rotation.y+=e*.35,n.rotation.y-=e*.6});let r=new R(new f(.35,.35,10.4,8,1,!0),new z({color:U.neonMint,transparent:!0,opacity:.18,depthWrite:!1}));r.position.set(0,7,0),this.scene.add(r);for(let[e,t]of[[-6,8],[6,8],[-6,-8],[6,-8]])this._solid(e,.65,t,2,1.3,2,`cover`);for(let[e,t]of[[8,-4],[8,4],[-8,-4],[-8,4]])this._solid(e,.65,t,1.5,1.3,2,`cover`,{accent:U.glowBlue});for(let[e,t]of[[7,8],[-7,8],[7,-8],[-7,-8]])this.collider(e,6.9,t,2.8,.2,2.8),this.place(ka(2.8,2.8,{kind:`floor`,thick:.2}),e,7,t),this.place(Aa(2.6,U.neonMint,{width:.07,height:.04}),e,7.03,t);for(let e of[1,-1]){this.place(Ba(14,{count:3}),0,11.4,e*10.88);for(let t of[-7,7])this.place(za(U.glowBlue),t,6,e*10.95,e>0?Math.PI:0)}}_buildCorridor(e){let t=e*co/2,n=(t+(t+e*po))/2;this._solid(0,0,n,uo,.2,po,`floor`),this._solid(0,4.15,n,uo,.3,po,`ceil`);for(let n of[-1,1])for(let r=0;r<3;r++){let i=t+e*(3+r*6);this._windowWall(n*3.7,i,0,6,fo,{w:2.4,h:1.2,y:1.5},!1,{trim:e>0?U.glowOrange:U.glowBlue})}for(let n=0;n<=3;n++){let r=t+e*n*6;for(let e of[-1,1])this.place(Oa(.12,fo,.5,{style:`plain`,trim:null}),e*3.44,0,r);this.place(Oa(uo,.25,.5,{style:`plain`,trim:null}),0,3.75,r)}this.place(Aa(17,14677247,{width:.3,height:.05,intensity:.7}),0,3.94,n);for(let t of[-1,1])this.place(Aa(po,e>0?U.glowOrange:U.glowBlue),t*3.35,.01,n);this._solid(-1.8*e,.6,t+e*5,1.5,1.2,.8,`cover`),this._solid(1.8*e,.6,t+e*11,1.5,1.2,.8,`cover`,{accent:U.glowBlue}),this._solid(-1.8*e,.6,t+e*15,1.5,1.2,.8,`cover`,{accent:U.neonMint})}_buildSideRoom(e){let t=e*so/2,n=t+e*mo,r=(t+n)/2;this._solid(r,0,0,mo,.2,ho,`floor`),this._solid(r,5.65,0,mo,.3,ho,`ceil`),this._solid(r,go/2,6.2,mo,go,bo,`wall`),this._solid(r,go/2,-6.2,mo,go,bo,`wall`),this._windowWall(n+e*bo/2,0,0,ho,go,{w:9.6,h:3.6,y:.9},!1,{trim:U.glowOrange});let i=7/2;for(let n of[-1,1]){let r=n*4.25;this._solid(t+e*.3,.5,r,.3,1,i,`wall`,{trim:null}),this.place(Aa(i,U.glowOrange,{width:.32,height:.04}),t+e*.3,1,r)}this._solid(t+e*5,.65,-3.5*e,2,1.3,1.5,`cover`),this._solid(t+e*9,.65,3.5*e,2,1.3,1.5,`cover`,{accent:U.glowBlue}),this._solid(t+e*10,.65,0,2,1.3,2,`cover`,{accent:U.neonMint}),this.collider(t+e*11.5,2.85,0,4,.3,10),this.place(ka(4,10,{kind:`floor`,thick:.3}),t+e*11.5,3,0);for(let e of[-1,1]){let t=Aa(3.2,e>0?U.neonMint:U.glowBlue,{alongX:!0,width:.04,height:1.4,intensity:.45});this.place(t,r,1.6,e*5.97)}this.place(Aa(12,14677247,{alongX:!0,width:.4,height:.05,intensity:.7}),r,5.44,0)}_buildSpawn(e,t){let n=e*29,r=n+e*vo/2;this._solid(0,0,r,_o,.2,vo,`floor`),this._solid(0,4.15,r,_o,.3,vo,`ceil`),this._solid(0,yo/2,r+e*vo/2,_o,yo,bo,`wall`,{trim:t}),this._solid(-7.2,yo/2,r,bo,yo,vo,`wall`,{trim:t}),this._solid(7.2,yo/2,r,bo,yo,vo,`wall`,{trim:t});for(let e of[-1,1])this._solid(e*5.25,yo/2,n,3.5,yo,bo,`wall`,{trim:t});this.place(Va(13,9,t),0,.1,r),this.place(Aa(12,t,{alongX:!0,width:.4,height:.05,intensity:.7}),0,3.94,r),this._solid(-3.5,.65,r-e*2,1.5,1.3,.8,`cover`,{accent:t}),this._solid(3.5,.65,r-e*2,1.5,1.3,.8,`cover`,{accent:t})}_buildDecor(){this._slidingDoors(),this._consoles(),this._floorGuides(),this._earthWindow(),this._floatingDebris()}_slidingDoors(){let e=new at({color:2764872,roughness:.5,flatShading:!0}),t=new at({color:U.glowOrange,emissive:U.glowOrange,emissiveIntensity:1.4});for(let n of[1,-1])for(let r of[-1,1]){let i=uo/2-.05,a=new x,o=new R(new P(i,3.9,.14),e);o.position.y=3.9/2,a.add(o);let s=new R(new P(.12,3.9,.16),t);s.position.set(r*-3.45/2,3.9/2,0),a.add(s),a.position.set(r*i/2,0,n*(11.2+.02)),this.scene.add(a),a.position.x=r*5.175000000000001}}_consoles(){let e=new at({color:1383214,roughness:.6,flatShading:!0}),t=[U.glowBlue,U.neonMint,U.glowOrange,U.neonPurple],n=(t,n,r,i,a,o)=>{let s=new x,c=new R(new P(.9,.55,.1),e);c.position.y=.275,s.add(c);let l=new R(new P(.7,.35,.06),new at({color:a,emissive:a,emissiveIntensity:1.6}));l.position.set(0,.38,.08),s.add(l),s.position.set(t,n,r),s.rotation.y=i,this.scene.add(s);let u=Math.random()*10;this.onUpdate(e=>{u+=e;let t=Math.floor(u*o)%2==0;l.material.emissiveIntensity=t?1.6:.3})};n(-3.44,1.8,15,Math.PI/2,t[0],.8),n(uo/2-.06,1.8,21,-Math.PI/2,t[1],1.2),n(-3.44,1.8,-15,Math.PI/2,t[2],.9),n(uo/2-.06,1.8,-21,-Math.PI/2,t[3],.6);for(let e of[1,-1]){let r=e*18;n(r,1.8,-5.94,e>0?-Math.PI:0,t[0],1),n(r,1.8,ho/2-.06,e>0?-Math.PI:0,t[2],.7)}}_floorGuides(){let e=new at({color:U.neonMint,emissive:U.neonMint,emissiveIntensity:1.8,transparent:!0,opacity:.85}),t=2.4;for(let n of[1,-1]){let r=n*28,i=n*12,a=Math.abs(i-r)/t|0;for(let i=0;i<a;i++){let a=r-n*i*t,o=new R(new P(.18,.02,.55),e);o.position.set(0,.02,a),this.scene.add(o);let s=new u(.14,.3,3),c=new R(s,e);c.rotation.x=Math.PI/2,c.rotation.z=n<0?Math.PI:0,c.position.set(0,.02,a-n*.4),this.scene.add(c)}}}_earthWindow(){let e=new j(14,20,14),t=new at({color:2254540,roughness:.85,metalness:0,flatShading:!0}),n=new R(e,t);n.position.set(47,-2,0),this.scene.add(n);let r=new at({color:16777215,roughness:1,transparent:!0,opacity:.28,flatShading:!0}),i=new R(new j(14.6,14,10),r);n.add(i),this.onUpdate(e=>{n.rotation.y+=e*.018,i.rotation.y-=e*.007})}_floatingDebris(){let e=new at({color:4870760,roughness:.9,flatShading:!0});for(let[t,n,r]of[[31,3,-18],[33,-1,12],[30,5,5],[35,2,-4],[-31,2,10],[-34,-1,-6]]){let i=.3+Math.random()*.5,a=new R(new P(i,i*.6,i*.8),e);a.position.set(t,n,r),a.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI),this.scene.add(a);let o=(Math.random()-.5)*.4,s=(Math.random()-.5)*.3;this.onUpdate(e=>{a.rotation.x+=o*e,a.rotation.y+=s*e})}}_buildLights(e){this.scene.add(new gt(12113151,1712448,.6)),this.keyLight(8372479,1.8,e.clone().setY(.35).normalize(),45);let t=14676223;this.pointLight(t,40,26,0,11.5,0),this.pointLight(U.neonMint,15,10,0,3,0),this.pointLight(t,22,18,0,3.5,20),this.pointLight(t,22,18,0,3.5,-20),this.pointLight(t,22,18,18,4.9,0),this.pointLight(t,22,18,-18,4.9,0),this.pointLight(U.glowOrange,22,14,0,3.5,34),this.pointLight(U.teamBlue,22,14,0,3.5,-34)}},So=.4,Co=class extends ba{constructor(e){super(e),this.moonGravity=16,this.zeroGZone={xMin:-5,xMax:5,zMin:-5,zMax:5},this.walkableZones=[{xMin:-24,xMax:-7,zMin:-38,zMax:38},{xMin:7,xMax:24,zMin:-38,zMax:38},{xMin:-24,xMax:24,zMin:-13,zMax:13},{xMin:-14,xMax:14,zMin:-44,zMax:-36},{xMin:-14,xMax:14,zMin:36,zMax:44}],this.spawnPoint=new N(0,0,-40),this.calloutZones=[{name:`Market Square`,xMin:-7,xMax:7,zMin:-13,zMax:13},{name:`East Arcade`,xMin:7,xMax:24,zMin:-38,zMax:38},{name:`West Alley`,xMin:-24,xMax:-7,zMin:-38,zMax:38},{name:`North Gate`,xMin:-14,xMax:14,zMin:36,zMax:44},{name:`South Gate`,xMin:-14,xMax:14,zMin:-44,zMax:-36},{name:`Sky Bridge`,xMin:-2,xMax:2,zMin:-12,zMax:12},{name:`North Roof`,xMin:-9,xMax:9,zMin:12,zMax:30},{name:`South Roof`,xMin:-9,xMax:9,zMin:-30,zMax:-12}],this.dummyPositions=[[-14,-30],[-14,-18],[-14,16],[-14,28],[14,30],[14,18],[14,-16],[14,-28],[-10,28],[10,28],[-10,-28],[10,-28]],this.healthPackPositions=[[-4,-37],[4,-37],[-16,-8],[-16,8],[16,-8],[16,8],[0,0],[-15,-24],[15,24]],this._build()}_build(){let e=$a(this.scene,`moon_city`),t=e.group.children.find(e=>e.userData.update);t&&this.onUpdate(e=>t.userData.update(e)),this._ground(),this._perimeter(),this._skyline(),this._building(0,21,16,18,5,U.neonPink,U.glowBlue,3),this._building(0,-21,16,18,5,U.glowBlue,U.neonPurple,5),this._stairs(-9.5,12,1,U.neonPink),this._stairs(9.5,12,1,U.glowBlue),this._stairs(-9.5,-12,-1,U.neonPink),this._stairs(9.5,-12,-1,U.glowBlue),this._bridge(),this._shopRow(-8,U.neonPink,[-10,0,12,20]),this._shopRow(8,U.glowBlue,[10,0,-12,-20]),this._cover(),this._streetDressing(),this._signs(),this._statue(),this._dome(),this._traffic(),this._lights(e.earthDir),this.finish()}_ground(){this.collider(0,-.4/2,0,48,So,88),this.place(ka(48,88,{kind:`street`,thick:So}),0,0,0);for(let e of[-1,1])this.place(ka(3.5,88,{kind:`sidewalk`,thick:.03}),e*22.25,.03,0),this.place(Aa(88,U.hullLight,{width:.08,height:.05}),e*20.5,0,0);this.place(Aa(88,U.neonPink),-7.5,0,0),this.place(Aa(88,U.glowBlue),7.5,0,0),this.place(Aa(88,U.neonPurple),-16,0,0),this.place(Aa(88,U.neonPurple),16,0,0);for(let e of[-12,12])for(let t=-34;t<=34;t+=4)this.place(Aa(1.6,U.hullLight,{width:.12,height:.02}),e,0,t);let e=new x,t=new R(new Ne(4.6,5,6),aa(U.neonMint));t.rotation.x=-Math.PI/2,t.position.y=.03,e.add(t),this.place(e,0,0,0),this.place(Va(14,8,U.teamBlue),0,0,-40),this.place(Va(14,8,U.glowOrange),0,0,40);for(let e of[-7,7])for(let t of[-36,36])this.collider(e,2.35,t,.7,4.7,.9);this.place(qa(U.glowBlue),0,0,-36),this.place(qa(U.glowOrange),0,0,36)}_perimeter(){this.collider(-24,5,0,So,10,88),this.collider(24,5,0,So,10,88),this.collider(0,5,44,48,10,So),this.collider(0,5,-44,48,10,So),this.place(Oa(So,10,88,{style:`facade`,trim:U.neonPurple,trim2:U.glowBlue,seed:7}),-24,0,0),this.place(Oa(So,10,88,{style:`facade`,trim:U.neonPurple,trim2:U.neonPink,seed:9}),24,0,0),this.place(Oa(48,10,So,{style:`facade`,trim:U.glowBlue,seed:11}),0,0,44),this.place(Oa(48,10,So,{style:`facade`,trim:U.glowOrange,seed:13}),0,0,-44);for(let e of[-1,1])this.place(Oa(1,.5,89,{style:`plain`,trim:null}),e*24,10,0),this.place(Oa(49,.5,1,{style:`plain`,trim:null}),0,10,e*44);for(let[e,t,n]of[[-23.7,Math.PI/2,U.neonPink],[23.7,-Math.PI/2,U.glowBlue]])for(let r of[-22,22]){let i=new x;i.add(Oa(8.4,4.4,.15,{style:`plain`,trim:null}));let a=Aa(7.8,n,{alongX:!0,width:.04,height:3.8,intensity:.6});a.position.set(0,.3,.09),i.add(a),this.place(i,e,5,r,t)}}_skyline(){let e=3,t=()=>(e=e*16807%2147483647)/2147483647,n=[U.neonPink,U.glowBlue,U.neonPurple,U.glowOrange,U.neonMint];for(let e=0;e<Math.PI*2;e+=.16){let r=34+t()*18,i=Math.cos(e)*r,a=Math.sin(e)*r*1.2,o=4+t()*4,s=4+t()*4,c=Math.hypot(i,a)+Math.max(o,s)*.75;if(Math.abs(i)-o/2<26&&Math.abs(a)-s/2<46||c>57)continue;let l=Math.sqrt(3249-c*c)-2,u=Math.min(l,14+t()*24);u<10||this.place(Ga(o,u,s,1+Math.floor(t()*20),n[Math.floor(t()*n.length)]),i,0,a)}}_building(e,t,n,r,i,a,o,s){this.collider(e,i/2,t,n,i,r),this.place(Wa(n,i,r,a,o,{seed:s}),e,0,t)}_shopRow(e,t,n){let r=e<0;n.forEach((n,i)=>{let a=2.5+i%2*1,o=5+i%3*2,s=e+(r?1:-1)*So/2;this.collider(s,a/2,n,So,a,o),this.place(Ua(So,a,o,t,{variant:i}),s,0,n,r?Math.PI:0)})}_cover(){let e=[[-17,-30,3,1.5],[-11,-18,1.5,3],[-18,-6,1.5,3],[-12,15,3,1.5],[-17,28,1.5,3],[17,30,3,1.5],[11,18,1.5,3],[18,6,1.5,3],[12,-15,3,1.5],[17,-28,1.5,3],[-3,0,1.5,1.5],[3,0,1.5,1.5],[0,-8,3,1],[0,8,3,1],[-7.5,11,1.5,1.5],[7.5,11,1.5,1.5],[-7.5,-11,1.5,1.5],[7.5,-11,1.5,1.5],[-15,2,1.5,3],[15,-2,1.5,3]],t=[U.glowOrange,U.glowBlue];e.forEach(([e,n,r,i],a)=>{let o=Math.max(r,i)>=3&&a%2==0;this.cover(o?Ia(r,1,i):Fa(r,1,i,t[a%2]),e,0,n,r,1,i,o)})}_stairs(e,t,n,r){for(let i=1;i<=4;i++){let a=t+n*i;this.collider(e,i/2,a,2,i,1),this.place(Oa(2,i,1,{style:`hull`,trim:r}),e,0,a)}}_bridge(){this.collider(0,5.1,0,3,.2,24),this.place(ka(3,24,{kind:`floor`,thick:.2}),0,5.2,0),this.place(La(24,.9,U.neonMint),-1.3,5.2,0,Math.PI/2),this.place(La(24,.9,U.neonMint),1.3,5.2,0,Math.PI/2);for(let e of[-8,0,8])this.collider(0,2.5,e,.5,5,.5),this.place(ja(5,U.glowBlue,.22),0,0,e);this.collider(-.7,5.85,-5.5,1.3,.8,1),this.place(Fa(1.3,.8,1,U.neonPink),-.7,5.2,-5.5),this.collider(.7,5.85,5.5,1.3,.8,1),this.place(Fa(1.3,.8,1,U.glowBlue),.7,5.2,5.5),this.collider(0,5.85,0,1.4,.8,1),this.place(Fa(1.4,.8,1,U.neonPurple),0,5.2,0)}_streetDressing(){for(let e=-36;e<=36;e+=12){this.place(Ra(U.neonPink),-20,0,e,0),this.place(Ra(U.glowBlue),20,0,e,Math.PI);for(let t of[-20,20])this.collider(t,2.15,e,.2,4.3,.2)}for(let e of[-10,10])this.collider(e,2.15,0,.2,4.3,.2);this.place(Ra(U.neonPurple),-10,0,0,Math.PI),this.place(Ra(U.neonPurple),10,0,0,0);for(let e of[21,-21])this.place(La(16,.8,U.glowBlue),0,5.3,e-9),this.place(La(16,.8,U.glowBlue),0,5.3,e+9)}_dome(){let e=oa(7317759,.06).clone();e.side=1;let t=new R(new j(60,24,12,0,Math.PI*2,0,Math.PI/2),e);t.renderOrder=2,this.scene.add(t);let n=new He(new T(new j(59.9,12,6,0,Math.PI*2,0,Math.PI/2)),new i({color:7309016,transparent:!0,opacity:.35}));this.scene.add(n),this.place(Ha(59.6,U.glowBlue,.35),0,.2,0)}_traffic(){[{x:-14,y:11.5,speed:9,color:U.neonPink},{x:-18,y:13.5,speed:-7,color:U.neonYellow},{x:14,y:12,speed:-10,color:U.glowBlue},{x:18,y:14,speed:8,color:U.neonMint}].forEach((e,t)=>{let n=Ka(e.color),r=-40+t*21;this.place(n,e.x,e.y,r,e.speed>0?-Math.PI/2:Math.PI/2),ke(`environment`,`hover_car`,n);let i=r,a=t*2.3;this.onUpdate(t=>{a+=t,i+=e.speed*t,i>48&&(i=-48),i<-48&&(i=48),n.position.z=i,n.position.y=e.y+Math.sin(a*1.7)*.25})})}_makeSignTex(e,t){let n=document.createElement(`canvas`);n.width=512,n.height=96;let r=n.getContext(`2d`);r.fillStyle=`#06080f`,r.fillRect(0,0,512,96);let i=`#`+t.toString(16).padStart(6,`0`);r.shadowColor=i,r.shadowBlur=22,r.fillStyle=i,r.font=`bold 40px "Orbitron","Courier New",monospace`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,256,48),r.fillText(e,256,48);let a=new Ke(n);return a.needsUpdate=!0,a}_signs(){let e=[{text:`LUNA-MART`,color:U.neonPink,x:-8.4,z:10,ry:Math.PI/2},{text:`CRATER NOODLES`,color:U.glowOrange,x:-8.4,z:0,ry:Math.PI/2},{text:`ZERO-G BREW`,color:U.neonMint,x:-8.4,z:-12,ry:Math.PI/2},{text:`ORBIT TECH`,color:U.glowBlue,x:8.4,z:10,ry:-Math.PI/2},{text:`FOXBOX GEAR`,color:U.neonPurple,x:8.4,z:0,ry:-Math.PI/2},{text:`SUNSHOT ARMS`,color:U.neonYellow,x:8.4,z:-12,ry:-Math.PI/2}];for(let t of e){let e=new x,n=this._makeSignTex(t.text,t.color),r=new R(new P(4.2,.75,.1),new at({map:n,emissiveMap:n,emissive:new B(t.color),emissiveIntensity:1.2,roughness:.5}));r.position.y=2.2,e.add(r);let i=new R(new P(4,.05,.06),new at({color:t.color,emissive:t.color,emissiveIntensity:2.8,roughness:.1}));i.position.set(0,1.78,.06),e.add(i),e.rotation.y=t.ry,this.scene.add(e),e.position.set(t.x,0,t.z)}}_statue(){let e=new x,t=new at({color:6060634,roughness:.55,metalness:.72,flatShading:!0,emissive:1714712,emissiveIntensity:.5}),n=new at({color:6975616,roughness:.75,metalness:.3,flatShading:!0}),r=(t,n,r=0,i=0,a=0,o=0,s=0,c=0)=>{let l=new R(t,n);return l.position.set(r,i,a),l.rotation.set(o,s,c),e.add(l),l};r(new P(2.4,.3,2.4),n,0,.15,0),r(new P(1.8,.3,1.8),n,0,.45,0),r(new P(1.2,1.4,1.2),n,0,1.15,0),r(new f(.12,.14,1.2,6),t,-.18,2.2,0),r(new f(.12,.14,1.2,6),t,.18,2.2,0),r(new P(.6,.85,.32),t,0,3.25,0),r(new j(.22,7,5),t,0,3.95,0),r(new f(.24,.22,.06,7),t,0,3.84,0),r(new f(.09,.1,.7,6),t,.44,3.55,0,0,0,-1.1),r(new j(.11,5,4),t,.82,4.05,0),r(new f(.09,.1,.65,6),t,-.42,3.45,0,0,0,.7),r(new P(.06,.65,.06),t,-.68,3.5,.08);let i=new R(new Ne(.8,1,16),new at({color:U.neonMint,emissive:U.neonMint,emissiveIntensity:2,side:2,transparent:!0,opacity:.8}));i.rotation.x=-Math.PI/2,i.position.y=.04,e.add(i),this.collider(0,.95,0,1.6,1.9,1.6),this.scene.add(e),e.position.set(0,0,0)}_lights(e){this.scene.add(new gt(10128639,2760010,.8)),this.keyLight(13623551,1.6,e.clone().setY(Math.abs(e.y)+.6).normalize(),55),this.pointLight(U.neonPink,10,22,0,3,11),this.pointLight(U.glowBlue,10,22,0,3,-11),this.pointLight(U.neonPurple,7,18,0,5,0),this.pointLight(U.glowBlue,7,20,0,5,-38),this.pointLight(U.glowOrange,7,20,0,5,38),this.pointLight(U.neonPink,5,24,-18,4,0),this.pointLight(U.glowBlue,5,24,18,4,0)}},wo={active:null,scale(e,t,n){let r=this.active;if(!r||(e*=r.pen??1,!r.falloff||!Number.isFinite(t)||!Number.isFinite(n)))return e;let i=Math.hypot(t-r.x,n-r.z);for(let[t,n]of r.falloff)if(i<=t)return e*n;return e*r.falloff[r.falloff.length-1][1]}},To=`modulepreload`,Eo=function(e){return`/games/moon-rangers/`+e},Do={},Oo=function(e){return e.pathname.endsWith(`.css`)},ko=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},Ao=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Eo(t,n);let r=s(t),i=Oo(r);return ko(Do,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}if((i?e.styles:e.all).has(r.href))return;let t=document.createElement(`link`);if(t.rel=i?`stylesheet`:To,i||(t.as=`script`),t.crossOrigin=``,t.href=r.href,a&&t.setAttribute(`nonce`,a),document.head.appendChild(t),i)return new Promise((e,n)=>{t.addEventListener(`load`,e),t.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${r}`)))})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},jo=new qe,Mo=()=>{},No=new N,Po=new N,Fo=26,Io=8.5,Lo=.5,Ro=1.35,zo=18,Bo=.7,Vo=1,Ho=e=>Math.atan2(Math.sin(e),Math.cos(e));function Uo(e,t){let n=e.clone(),r=t.isColor?t:new B(t);return n.onBeforeCompile=e=>{e.uniforms.uTeam={value:r},e.fragmentShader=e.fragmentShader.replace(`void main() {`,`uniform vec3 uTeam;
void main() {`).replace(`#include <map_fragment>`,`#include <map_fragment>
      {
        // Suit texels are a dark purple (b > r > g); fur is orange, muzzle white
        vec3 c = diffuseColor.rgb;
        float suit = smoothstep(0.0, 0.02, c.b - c.r) * smoothstep(0.0, 0.02, c.b - c.g) * (1.0 - smoothstep(0.25, 0.4, c.b));
        float shade = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)) / 0.05, 0.35, 1.6);
        diffuseColor.rgb = mix(c, uTeam * shade * 0.6, suit);
      }`)},n.customProgramCacheKey=()=>`fox-suit-tint`,n}var Wo=.025,Go=[3373055,16724770];function Ko(e,t){let n=new z({color:Go[e===0?0:1],side:1});return n.onBeforeCompile=e=>{e.uniforms.uOutlineWidth={value:t},e.vertexShader=e.vertexShader.replace(`void main() {`,`uniform float uOutlineWidth;
void main() {`).replace(`#include <skinning_vertex>`,`#include <skinning_vertex>
#ifdef USE_SKINNING
  transformed += normalize( objectNormal ) * uOutlineWidth;
#endif`)},n.customProgramCacheKey=()=>`team-outline`,n}jo.layers.set(1);var qo=4,Jo=30,Yo=2.5,Xo=3,Zo=.12,Qo=18,$o=.4,es=e=>e<=5?.6:e<=9?.5:e<=14?.42:e<=22?.32:.2,ts=1.2,ns=3.5,rs=3.5,is=2.8,as=class e{constructor(e,t,n,r=`rifleman`,i=null){this.scene=e,this.health=100,this.alive=!0,this._timer=0,this.role=r,this._hitObjects=i,this._posX=t,this._posZ=n,this._startX=t,this._startZ=n,this._x=t,this._z=n,this._flankBias=(Math.random()-.5)*8,this._state=`engage`,this._stateTimer=0,this._strafeDir=Math.random()<.5?1:-1,this._strafeTimer=0,this._attackCooldown=Math.random()*Yo,this._abilityCooldown=8+Math.random()*6,this._abilityActive=!1,this._abilityTimer=0,this._target=null,this.getCandidates=null,this._targetSelectTimer=0,this.onFire=null,this.onAbility=null,this.nav=null,this._waypoint=null,this._pathTimer=0,this._sightTimer=Math.random()*.3,this._hasLos=!1,this.spawnPositions=null,this.losBlockers=null,this._legPhase=Math.random()*Math.PI*2,this._moving=!1,this.gravity=Fo,this._posY=0,this._vy=0,this._airborne=!1,this._crouch=!1,this._crouchTimer=3+Math.random()*6,this._jumpTimer=4+Math.random()*6,this._aimPause=0,this._aimTimer=0,this._hasLos=!1,this._velX=0,this._velZ=0,this._team=1,this._foxAnimator=null,this._buildMeshes(e),this._applyRoleAppearance()}_buildMeshes(e){this._root=new Ft,this._root.position.set(this._posX,0,this._posZ),e.add(this._root),this._modelGroup=new x,this._root.add(this._modelGroup);let t=new ht({color:3821664}),n=new P(.19,.72,.22);this._legL=new R(n,t),this._legR=new R(n,t),this._legL.position.set(-.15,.36,0),this._legR.position.set(.15,.36,0),this._legL.castShadow=!0,this._legR.castShadow=!0,this._root.add(this._legL),this._root.add(this._legR);let r=new P(.16,.08,.32),i=new R(r,t),a=new R(r,t);i.position.set(-.15,.04,.05),a.position.set(.15,.04,.05),this._root.add(i,a);let o=new P(.58,1.05,.33);this._bodyMat=new ht({color:4875904}),this.body=new R(o,this._bodyMat),this.body.position.y=1.24,this.body.castShadow=!0,this.body.userData.dummy=this,this.body.userData.isHead=!1,this._root.add(this.body),this._chestMat=new ht({color:3822960});let s=new R(new P(.36,.48,.08),this._chestMat);s.position.set(0,1.32,.19),this._root.add(s),this._shoulderMat=new ht({color:3821664});let c=new P(.22,.18,.24),l=new R(c,this._shoulderMat),u=new R(c,this._shoulderMat);l.position.set(-.38,1.64,0),u.position.set(.38,1.64,0),this._root.add(l,u);let d=new P(.14,.44,.16),p=new R(d,this._bodyMat),m=new R(d,this._bodyMat);p.position.set(-.38,1.33,0),m.position.set(.38,1.33,0),this._root.add(p,m);let h=new P(.11,.36,.13);this._armMat=new ht({color:2701376});let g=new R(h,this._armMat),_=new R(h,this._armMat);g.position.set(-.38,.99,.02),_.position.set(.38,.99,.02),this._root.add(g,_);let v=new R(new f(.08,.1,.18,6),this._bodyMat);v.position.y=1.85,this._root.add(v);let y=new P(.34,.3,.3);this._headMat=new ht({color:13386803}),this.head=new R(y,this._headMat),this.head.position.y=2.08,this.head.castShadow=!0,this.head.userData.dummy=this,this.head.userData.isHead=!0,this._root.add(this.head),this._helmetMat=new ht({color:11153440});let b=new R(new j(.2,7,5,0,Math.PI*2,0,Math.PI/2),this._helmetMat);b.position.y=2.09,this._root.add(b);let S=new ht({color:1120288}),C=new R(new P(.3,.1,.04),S);C.position.set(0,2.1,.17),this._root.add(C),this._weapMat=new ht({color:1710618});let w=new R(new P(.07,.1,.38),this._weapMat);w.position.set(-.36,1.08,.26);let T=new R(new P(.04,.04,.22),this._weapMat);T.position.set(-.36,1.11,.47);let E=new R(new P(.06,.08,.15),this._weapMat);E.position.set(-.36,1.04,.09),this._weapMesh=w,this._root.add(w,T,E);let D=new jt(.6,.06);this._barMat=new z({color:65365,side:2}),this._bar=new R(D,this._barMat),this._bar.position.y=2.55,this._bar.rotation.x=-.25,this._root.add(this._bar),this._muzzle=null,this._bakeStaticDecor(),this._trySwapModel()}_bakeStaticDecor(){let e=new Set([this._legL,this._legR,this.body,this.head,this._bar,this._modelGroup]),t=new Map,n=[];for(let r of this._root.children.slice()){if(e.has(r)||!r.isMesh)continue;r.updateMatrix();let i=r.geometry.clone();i.applyMatrix4(r.matrix),t.has(r.material)||t.set(r.material,[]),t.get(r.material).push(i),n.push(r)}n.forEach(e=>this._root.remove(e));for(let[e,n]of t){let t=lt(n,!1);n.forEach(e=>e.dispose()),t&&this._root.add(new R(t,e))}}async _trySwapModel(){let{loadFoxModel:e}=await Ao(async()=>{let{loadFoxModel:e}=await import(`./Assets-BZyYhcjW.js`).then(e=>e.t);return{loadFoxModel:e}},__vite__mapDeps([0,1,2])),{clone:t}=await Ao(async()=>{let{clone:e}=await import(`./SkeletonUtils-CZe9l4Nj.js`).then(e=>e.t);return{clone:e}},__vite__mapDeps([2,1])),{FoxAnimator:n}=await Ao(async()=>{let{FoxAnimator:e}=await Promise.resolve().then(()=>Tm);return{FoxAnimator:e}},void 0),r=await e();if(!r)return;let i=t(r.scene),a=i.getObjectByName(`Sun`);a&&a.parent?.remove(a),i.updateMatrixWorld(!0),i.traverse(e=>{e.isSkinnedMesh&&e.skeleton.pose()}),i.updateMatrixWorld(!0);let o=new Tt().setFromObject(i,!0),s=2/(o.max.y-o.min.y||1);i.scale.setScalar(s),i.position.set(0,-o.min.y*s,0),i.updateMatrixWorld(!0),i.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0,e.frustumCulled=!1)});let c=this._team===0?3373055:16724770;i.traverse(e=>{if(!e.isMesh)return;let t=e.material?.name??``;/shirt/i.test(t)?e.material=Uo(e.material,c):/headband/i.test(t)&&(e.material=e.material.clone(),e.material.color.set(c),e.material.emissive?.set(0))});let l=[];i.traverse(e=>{e.isMesh&&!/scar|beard/i.test(e.material?.name??``)&&l.push(e)});let u=Ko(this._team,Wo/s);this._outlineMat=u;for(let e of l){let t=e.isSkinnedMesh?new $e(e.geometry,u):new R(e.geometry,u);e.isSkinnedMesh&&t.bind(e.skeleton,e.bindMatrix),t.position.copy(e.position),t.quaternion.copy(e.quaternion),t.scale.copy(e.scale),e.isSkinnedMesh||t.scale.multiplyScalar(1.04),t.renderOrder=-1,t.frustumCulled=!1,t.userData.isOutline=!0,e.parent.add(t),(this._outlines??=[]).push(t)}this._modelGroup.clear(),this._modelGroup.add(i),this._hbBones={hips:i.getObjectByName(`mixamorigHips`),neck:i.getObjectByName(`mixamorigNeck`),head:i.getObjectByName(`mixamorigHead`),headTop:i.getObjectByName(`mixamorigHeadTop_End`),lFoot:i.getObjectByName(`mixamorigLeftFoot`),rFoot:i.getObjectByName(`mixamorigRightFoot`)},Object.values(this._hbBones).some(e=>!e)&&(this._hbBones=null);for(let e of this._root.children)e.isMesh&&e!==this._bar&&(e.material.visible=!1);this._foxAnimator=new n(i,{onTurnComplete:e=>{this._root.rotation.y+=e}}),this._foxAnimator.update(0),this._glbLoaded=!0,this._fitHitboxes()}_applyRoleAppearance(){let e={rifleman:{body:2245802,head:13382434,chest:1717128,helmet:11149841},sniper:{body:3359778,head:8965154,chest:2372372,helmet:6728209},cqb:{body:5579281,head:16737826,chest:4460800,helmet:14500864},tank:{body:5588002,head:16755200,chest:4469521,helmet:14518272},healer:{body:1135923,head:2293640,chest:668450,helmet:1166438}},t=e[this.role]??e.rifleman;this._bodyMat.color.set(t.body),this._headMat.color.set(t.head),this._chestMat&&this._chestMat.color.set(t.chest),this._helmetMat&&this._helmetMat.color.set(t.helmet)}get root(){return this._root}get dead(){return!this.alive}setTarget(e){this._target=e}_selectTarget(){if(!this.getCandidates)return;let e=this.getCandidates().filter(e=>!e.dead);if(!e.length){this._target=null;return}let t=null,n=1/0;for(let r of e){let e=r.root.position,i=Math.hypot(e.x-this._posX,e.z-this._posZ);i<n&&(n=i,t=r)}this._target=t}setHighlight(e,t=!1){let n=this._outlineMat;if(n){n.color.set(e??Go[this._team===0?0:1]),n.depthTest=!(e!=null&&t),n.needsUpdate=!0;for(let e of this._outlines??[])e.renderOrder=n.depthTest?-1:999}}getMeshes(){return this._glbLoaded,[this.body,this.head]}applyTeamColor(e){this._team=e;let t=this._bodyMat.color.clone();e===0?(t.r*=.55,t.g*=.7,t.b=Math.min(1,t.b*1.6+.15)):(t.r=Math.min(1,t.r*1.6+.15),t.g*=.6,t.b*=.5),this._bodyMat.color.copy(t)}get maxHealth(){return this.role===`tank`?300:100}takeDamage(e,t){if(!this.alive)return!1;e=wo.scale(e,this._x,this._z);let n=this._abilityActive&&this.role===`tank`?e*.5:e;this.health=Math.max(0,this.health-n);let r=t?this._headMat:this._bodyMat,i=r.color.getHex();r.color.set(t?16776960:16777215),setTimeout(()=>{this.alive&&r.color.set(i)},t?120:80);let a=this.health/this.maxHealth;return this._bar.scale.x=Math.max(.01,a),this._barMat.color.set(a>.5?65365:a>.25?16755200:16720384),this.health<=0&&(this._die(t),!0)}_setHittable(e){let t=[this.body,this.head];this._modelGroup.traverse(e=>{e.isMesh&&t.push(e)});for(let n of t)e?delete n.raycast:n.raycast=Mo}_die(e=!1){if(this.alive=!1,this._setHittable(!1),this._abilityActive=!1,this._timer=qo,this._bodyMat.emissive&&this._bodyMat.emissive.set(0),this._headMat.emissive&&this._headMat.emissive.set(0),this._glbLoaded){this._foxAnimator?.playDeath({headshot:e,from:this._hitSide(),crouching:this._crouch});let t=this._root;setTimeout(()=>{this.alive||(t.visible=!1)},2500)}else this._root.visible=!1,this.body.visible=!1,this.head.visible=!1}_hitSide(){if(!this._target)return`front`;let e=this._target.root.position,t=Ho(Math.atan2(e.x-this._posX,e.z-this._posZ)-this._root.rotation.y);return Math.abs(t)<=Math.PI/4?`front`:Math.abs(t)>=Math.PI*3/4?`back`:t>0?`left`:`right`}_fitHitboxes(){let e=this._hbBones;if(!e)return;let t=(e,t)=>this._root.worldToLocal(e.getWorldPosition(t)),n=t(e.head,No),r=t(e.headTop,Po),i=Math.max(.2,r.distanceTo(n))*1.5,a=.75;this.head.position.set(n.x+(r.x-n.x)*a,n.y+(r.y-n.y)*a,n.z+(r.z-n.z)*a),this.head.scale.set(i*.8/.34,i/.3,i*.7/.3);let o=t(e.neck,No).y,s=Math.min(t(e.lFoot,Po).y,t(e.rFoot,Po).y)-.1,c=t(e.hips,Po),l=Math.max(.4,o-s);this.body.position.set(c.x,s+l/2,c.z),this.body.scale.set(.62/.58,l/1.05,.5/.33)}_respawnAt(e,t){this.nav&&!this.netDriven&&([e,t]=this.nav.nearestFree(e,t)),this._waypoint=null,this._pathTimer=0,this._posX=e,this._posZ=t,this._posY=0,this._vy=0,this._airborne=!1,this._crouch=!1,this._aimPause=0,this._x=e,this._z=t,this._root.position.set(e,0,t),this._root.visible=!0,this.alive=!0,this._setHittable(!0),this.health=this.maxHealth,this._abilityActive=!1,this._bar.scale.x=1,this._barMat.color.set(65365),this._attackCooldown=Yo*.5+Math.random()*Yo,this._abilityCooldown=8+Math.random()*6,this._targetSelectTimer=0,this._state=`engage`,this._foxAnimator?.reset(),this._glbLoaded||(this.body.visible=!0,this.head.visible=!0),this._applyRoleAppearance()}_nextWaypoint(e,t){if(!this.nav)return null;let n=this._waypoint,r=n&&Math.hypot(n[0]-this._posX,n[1]-this._posZ)<.35;return(this._pathTimer<=0||r)&&(this._pathTimer=.35+Math.random()*.15,this._waypoint=this.nav.nextPoint(this._posX,this._posZ,e,t)),this._waypoint}_tryMove(e,t){let n=this.nav,r=this._posX,i=this._posZ;if(n?.blocked(r,i)){let[a,o]=n.nearestFree(r,i),s=Math.hypot(a-r,o-i)||1,c=Math.min(s,Math.hypot(e,t));this._posX+=(a-r)/s*c,this._posZ+=(o-i)/s*c}else n?.blocked(r+e,i+t)?n.blocked(r+e,i)?n.blocked(r,i+t)||(this._posZ=i+t):this._posX=r+e:(this._posX=r+e,this._posZ=i+t)}setNetDriven(e){this.netDriven=!0,this.netId=e,this._snaps=[],this.getCandidates=null,this.getObjective=null}pushNetState(e,t,n,r,i,a){let o=performance.now(),s=this._snaps[this._snaps.length-1];!a&&this.alive?this._die(!1):a&&!this.alive?(this._respawnAt(e,n),this._snaps=[{t:o,x:e,y:t,z:n,yaw:r}]):((!s||s.x!==e||s.y!==t||s.z!==n||s.yaw!==r)&&(s&&Math.hypot(e-s.x,n-s.z)>12&&(this._snaps=[]),this._snaps.push({t:o,x:e,y:t,z:n,yaw:r}),this._snaps.length>20&&this._snaps.shift()),this._netCrouch=!!i)}_netUpdate(e){if(!this.alive){this._foxAnimator?.update(e);return}let t=this._snaps;if(!t.length)return;let n=performance.now()-100,r=t[0],i=t[0];for(let e=t.length-1;e>=0;e--)if(t[e].t<=n){r=t[e],i=t[e+1]??t[e];break}let a=i.t-r.t,o=a>0?Math.min(1,Math.max(0,(n-r.t)/a)):1,s=r.x+(i.x-r.x)*o,c=r.y+(i.y-r.y)*o,l=r.z+(i.z-r.z)*o,u=r.yaw+Ho(i.yaw-r.yaw)*o;if(e>0){let t=Math.min(1,e*10);this._velX+=((s-this._posX)/e-this._velX)*t,this._velZ+=((l-this._posZ)/e-this._velZ)*t}if(this._posX=s,this._posY=c,this._posZ=l,this._x=s,this._z=l,this._moving=Math.hypot(this._velX,this._velZ)>.6,this._airborne=c>.05,this._crouch=this._netCrouch,this._root.position.set(s,c,l),this._root.rotation.y=u+Math.PI,this._foxAnimator){let t=this._root.rotation.y,n=Math.cos(t),r=Math.sin(t);this._foxAnimator.setInput({vx:this._velX*n-this._velZ*r,vz:this._velX*r+this._velZ*n,crouch:this._crouch,airborne:this._airborne,vy:0,aiming:!0}),this._foxAnimator.update(e),this._fitHitboxes()}}update(t){if(this.netDriven)return this._netUpdate(t);if(!this.alive){if(this._foxAnimator?.update(t),this._timer-=t,this._timer<=0){let[e,t]=this._pickRespawnPos();this._respawnAt(e,t)}return}this._stateTimer+=t,this._strafeTimer+=t,this._pathTimer-=t,this._sightTimer-=t,this.getCandidates&&(this._target?.dead?(this._selectTarget(),this._targetSelectTimer=.5):(this._targetSelectTimer-=t,this._targetSelectTimer<=0&&(this._targetSelectTimer=.5,this._selectTarget())));let n=0,r=0,i=this._root.rotation.y;if(this._target&&!this._target.dead){let a=this._target.root.position.x,o=this._target.root.position.z,s=a-this._posX,c=o-this._posZ,l=Math.hypot(s,c)||.001;i=Math.atan2(s,c);let u=s/l,d=c/l,f=d,p=-u;if(this._sightTimer<=0){this._sightTimer=.3;let e=this._hasLos;this._hasLos=this._hasLineOfSight(No.set(this._posX,this._posY+1.2,this._posZ).clone(),this._target.root.position.clone().setY(this._target.root.position.y+1.2)),this._hasLos&&!e&&(this._attackCooldown=this._sinceBurst>Yo?$o*(1+Math.random()):Math.max(this._attackCooldown,$o))}if(this._hasLos?l<rs?this._state=`retreat`:l<=8.5&&this._state===`engage`?(this._state=`strafe`,this._stateTimer=0,this._strafeTimer=0):(l>11&&this._state===`strafe`||this._state===`retreat`&&l>rs*2)&&(this._state=`engage`):this._state=`engage`,this._strafeTimer>is&&(this._strafeTimer=0,this._strafeDir*=-1),this._state===`engage`){let e=this._nextWaypoint(a,o),t=a+f*this._flankBias,i=o+p*this._flankBias,s=this._hasLos&&!this.nav?.blocked(t,i),c=e?e[0]:s?t:a,u=e?e[1]:s?i:o,d=c-this._posX,m=u-this._posZ,h=Math.hypot(d,m)||.001,g=l>zo?Ro:1;n=d/h*ns*g,r=m/h*ns*g}else this._state===`strafe`?(n=f*this._strafeDir*ns*.85,r=p*this._strafeDir*ns*.85):this._state===`retreat`&&(n=-u*ns,r=-d*ns);if(this._state===`strafe`&&!this._airborne?(this._crouchTimer-=t,this._crouchTimer<=0&&(this._crouch=!this._crouch&&Math.random()<.6,this._crouchTimer=this._crouch?1.5+Math.random()*1.5:4+Math.random()*5),this._jumpTimer-=t,this._jumpTimer<=0&&!this._crouch&&(this._jumpTimer=5+Math.random()*5,this._airborne=!0,this._vy=Io)):this._state!==`strafe`&&(this._crouch=!1),this._crouch&&(n*=Lo,r*=Lo),this._abilityCooldown-=t,this._abilityCooldown<=0&&(this._abilityCooldown=this._getAbilityCooldown(),this._triggerAbility(l)),this._abilityActive&&(this._abilityTimer-=t,this._abilityTimer<=0&&(this._abilityActive=!1,this._applyRoleAppearance())),this._attackCooldown-=t,this._sinceBurst=(this._sinceBurst??99)+t,this._attackCooldown<=0&&l<=Jo){let t=new N(this._posX,this._posY+(this._crouch?.8:1.2),this._posZ),n=this._target.root.position.clone().setY(this._target.root.position.y+1.2);if(this._hasLos=this._hasLineOfSight(t,n),!this._hasLos)this._attackCooldown=.4,this._burst=0;else{this._burst=(this._burst||Xo)-1,this._sinceBurst=0,this._aimPause=Bo,this._aimTimer=1.5,this._attackCooldown=this._burst?Zo:Yo*(.8+Math.random()*.4);let r=this._target,i=r instanceof e,a=Math.random()<es(l)*(i?ts:r.isSprinting?.7:1),o=l/55;n.x+=(i?r._velX:r.velocity.x)*o,n.z+=(i?r._velZ:r.velocity.z)*o,this._fireFlash(),this.onFire?.(t,n,a,Qo,r)}}}let a=this.getObjective?.()??null;if(a){let e=a.x-this._posX,t=a.z-this._posZ,o=Math.hypot(e,t),s=this._target&&!this._target.dead?this._target.root.position:null,c=s?Math.hypot(s.x-this._posX,s.z-this._posZ):1/0;if(o>(a.r??2)+1.5&&c>rs*1.5){let e=this._nextWaypoint(a.x,a.z),t=e?e[0]:a.x,s=e?e[1]:a.z,l=t-this._posX,u=s-this._posZ,d=Math.hypot(l,u)||.001,f=ns*(o>zo&&c>Jo?Ro:1);n=l/d*f,r=u/d*f,this._crouch=!1,c>Jo&&(i=Math.atan2(l,u))}}this._aimPause>0&&(this._aimPause-=t,this._airborne||(n=0,r=0)),this._aimTimer>0&&(this._aimTimer-=t),this._moving=n!==0||r!==0;let o=this._posX,s=this._posZ;if(this._moving&&this._tryMove(n*t,r*t),t>0&&(this._velX=(this._posX-o)/t,this._velZ=(this._posZ-s)/t),this._moving&&t>0){let e=Math.hypot(n,r),i=Math.hypot(this._velX,this._velZ);this._blockedTime=i<e*.3?(this._blockedTime??0)+t:0,this._blockedTime>.6&&(this._blockedTime=0,this._state===`retreat`&&(this._state=`strafe`),this._strafeDir*=-1,this._strafeTimer=0,this._flankBias=-(this._flankBias??0))}else this._blockedTime=0;this._airborne&&(this._posY+=this._vy*t,this._vy-=this.gravity*t,this._posY<=0&&(this._posY=0,this._vy=0,this._airborne=!1)),this._root.position.set(this._posX,this._posY,this._posZ);let c=this._foxAnimator,l=Ho(i-this._root.rotation.y);if(c?.isTurning||c?.isLoaded&&!this._moving&&!this._airborne&&Math.abs(l)>Vo&&c.playTurn(Math.sign(l))||(this._root.rotation.y+=l*Math.min(t*10,1)),this._x=this._posX,this._z=this._posZ,this._foxAnimator){let e=this._root.rotation.y,n=Math.cos(e),r=Math.sin(e);this._foxAnimator.setInput({vx:this._velX*n-this._velZ*r,vz:this._velX*r+this._velZ*n,crouch:this._crouch,airborne:this._airborne,vy:this._vy,aiming:this._aimTimer>0||this._hasLos&&!!this._target&&!this._target.dead}),(this._target?Math.hypot(this._posX-this._target.root.position.x,this._posZ-this._target.root.position.z):0)<45&&this._foxAnimator.update(t),this._fitHitboxes()}if(!this._glbLoaded){if(this._moving){this._legPhase+=t*9;let e=Math.sin(this._legPhase);this._legL.position.y=.36+e*.1,this._legR.position.y=.36-e*.1,this._legL.rotation.x=e*.35,this._legR.rotation.x=-e*.35,this.body.position.y=1.24+Math.abs(e)*.03}else this._legL.position.y=.36,this._legR.position.y=.36,this._legL.rotation.x=0,this._legR.rotation.x=0,this.body.position.y=1.24}}_hasLineOfSight(e,t){if(!this.losBlockers?.length)return!0;let n=t.clone().sub(e),r=n.length();return jo.set(e,n.normalize()),jo.far=r-.5,jo.intersectObjects(this.losBlockers,!1).length===0}_pickRespawnPos(){if(!this.spawnPositions?.length)return[this._startX,this._startZ];let e=this._target?.root.position.x??this._startX,t=this._target?.root.position.z??this._startZ,n=this.spawnPositions[0],r=0;for(let i of this.spawnPositions){let a=Math.hypot(i[0]-e,i[1]-t);a>r&&(r=a,n=i)}return n}_getAbilityCooldown(){return({rifleman:10,sniper:15,cqb:12,tank:12,healer:14}[this.role]??12)+(Math.random()-.5)*4}_triggerAbility(e){let t=new N(this._posX,1,this._posZ);switch(this.onAbility?.(this.role,t),this.role){case`tank`:this._abilityActive=!0,this._abilityTimer=4,this._bodyMat.color.set(65416),this._bodyMat.emissive?.set(65348);break;case`healer`:this.health=this.maxHealth,this._bar.scale.x=1,this._barMat.color.set(65365),this._bodyMat.color.set(4521898),setTimeout(()=>{this.alive&&this._applyRoleAppearance()},600);break;case`cqb`:this._abilityActive=!0,this._abilityTimer=2,this._bodyMat.color.set(16737792);break;case`sniper`:this._bodyMat.color.set(16772608),this._headMat.color.set(16772608),setTimeout(()=>{this.alive&&this._applyRoleAppearance()},500);break;case`rifleman`:this._bodyMat.color.set(16746496),setTimeout(()=>{this.alive&&this._applyRoleAppearance()},300)}}_fireFlash(){if(this._foxAnimator?.triggerShoot(),!this._glbLoaded){let e=this._bodyMat.color.getHex();this._bodyMat.color.set(16720384),setTimeout(()=>{this.alive&&this._bodyMat.color.set(e)},120)}}},os=50,ss=1.5,cs=18,ls=null;function us(){if(ls)return ls;let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`#fff`),n.addColorStop(.4,`#666`),n.addColorStop(1,`#000`),t.fillStyle=n,t.fillRect(0,0,64,64),ls=new Ke(e)}var ds=class{constructor(e,t,n){this._pos=new N(t,0,n),this.active=!0,this._timer=0;let r=new P(.4,.4,.4),i=new ht({color:65365,emissive:new B(34858)});this._mesh=new R(r,i),this._mesh.position.set(t,.42,n),this._mesh.castShadow=!0,e.add(this._mesh);let a=new P(.08,.3,.08),o=new ht({color:16777215}),s=new R(a,o);s.position.set(0,.01,0),this._mesh.add(s);let c=new R(new P(.3,.08,.08),o);c.position.set(0,.01,0),this._mesh.add(c),this._glow=new R(new Dt(1.9,24),new z({map:us(),color:65365,transparent:!0,opacity:.55,depthWrite:!1,blending:2})),this._glow.rotation.x=-Math.PI/2,this._glow.position.set(t,.03,n),e.add(this._glow);let l=new Ne(.6,.75,24),u=new z({color:65365,side:2,transparent:!0,opacity:.5});this._ring=new R(l,u),this._ring.rotation.x=-Math.PI/2,this._ring.position.set(t,.02,n),e.add(this._ring)}tryPickup(e){if(!this.active||e.dead||e.hp>=e.maxHp)return!1;let t=e.root.position.x-this._pos.x,n=e.root.position.z-this._pos.z;return Math.hypot(t,n)>ss?!1:(e.hp=Math.min(e.maxHp,e.hp+os),e._updateHealthHUD(),this.active=!1,this._mesh.visible=!1,this._ring.visible=!1,this._glow.visible=!1,this._timer=cs,!0)}update(e){if(!this.active){this._timer-=e,this._timer<=0&&(this.active=!0,this._mesh.visible=!0,this._ring.visible=!0,this._glow.visible=!0);return}let t=performance.now()*.001;this._mesh.rotation.y+=e*1.8,this._mesh.position.y=.42+.07*Math.sin(t*2),this._glow.material.opacity=.5+.12*Math.sin(t*3),this._ring.material.opacity=.35+.2*Math.sin(t*2)}},fs=26,ps=11,ms=5,hs=11,gs=8,_s=1.65,vs=.5,ys=1.2,bs=3,xs=6,Ss=.7,Cs=1.3,ws=.7,Ts=50,Es=38,Ds=13,Os=1.7,ks=.9,As=.002,js=.4,Ms=5,Ns=.3,Ps=3,Fs=1.5,Is=.35,Ls=class{constructor(e,t){this.camera=e,this.root=new Ft,this.pitchObj=new Ft,this.pitchObj.position.y=Os,this.pitchObj.add(e),this.root.add(this.pitchObj),this.velocity=new N,this.onGround=!0,this.isCrouching=!1,this.isSprinting=!1,this.isTacSprint=!1,this.isSliding=!1,this._tacCharge=bs,this._tacArmed=!1,this._lastShiftTap=0,this._slideTimer=0,this._slideCd=0,this._slideDir=new N,this._wasSprinting=!1,this.inZeroG=!1,this.hp=100,this.maxHp=100,this.dead=!1,this._deathTimer=0,this.regen=!1,this._sinceHurt=0,this._iframes=0,this._damageTimer=0,this._killerName=``,this.moveSpeedMult=1,this.bubbleDomeActive=!1,this.overshield=0,this.isADS=!1,this.moonGravity=null,this.spawnPoint=new N(0,0,-33),this.weapon=null,this.onHit=null,this.onShot=null,this.onDeath=null,this.onRespawn=null,this.onAbility=null,this.onUltimate=null,this.ultReady=!1,this.walkableZones=null,this.nav=null,this._firing=!1,this.keys={},this.locked=!1,this._moveDir=new N,this._moveEuler=new k,this._dirEl=document.getElementById(`hit-dir`),this._dirTimer=0,this._stateEl=document.getElementById(`state`),this._zeroGEl=document.getElementById(`zero-g-badge`),this._hpBarEl=document.getElementById(`health-bar`),this._hpTextEl=document.getElementById(`health-text`),this._vignetteEl=document.getElementById(`damage-vignette`),this._deathEl=document.getElementById(`death-screen`),this._killedByEl=document.getElementById(`killed-by`),this._countdownEl=document.getElementById(`respawn-countdown`),this._initPointerLock(t),this._initInput(),this._updateHealthHUD()}takeDamage(e,t=`Enemy`,n=null){if(!(this.dead||this._iframes>0)){if(this.bubbleDomeActive&&(e=Math.ceil(e*.5)),this.overshield>0){let t=Math.min(this.overshield,e);this.overshield-=t,e-=t}if(this.hp=Math.max(0,this.hp-e),this._sinceHurt=0,this._killerName=t,n&&(this._killerPos=n.clone()),this._damageTimer=Is,this._updateHealthHUD(),n&&this._dirEl){let e=n.x-this.root.position.x,t=n.z-this.root.position.z,r=(this.root.rotation.y+Math.PI-Math.atan2(e,t))*(180/Math.PI);this._dirEl.style.transform=`rotate(${r}deg)`,this._dirEl.style.opacity=`1`,this._dirTimer=2.2}this.hp<=0&&this._die()}}_die(){this.dead=!0,this._deathTimer=Ps,this.velocity.set(0,0,0),this._firing=!1,this.weapon?.cancel?.(),this._killedByEl&&(this._killedByEl.textContent=`KILLED BY ${this._killerName.toUpperCase()}`),this._countdownEl&&(this._countdownEl.textContent=Math.ceil(Ps)),this._deathEl&&this._deathEl.classList.add(`visible`),this.onDeath?.(this._killerName)}_updateKillcam(e){let t=this.killcamTarget,n=t?._root?.position??this._killerPos;if(!n)return;let r=this.root.position.y+this.pitchObj.position.y,i=n.x-this.root.position.x,a=n.z-this.root.position.z,o=n.y+(t?1.2:0)-r,s=Math.atan2(-i,-a),c=Math.atan2(o,Math.hypot(i,a)),l=s-this.root.rotation.y;l=Math.atan2(Math.sin(l),Math.cos(l));let u=Math.min(1,e*5);this.root.rotation.y+=l*u,this.pitchObj.rotation.x+=(c-this.pitchObj.rotation.x)*u,this.pitchObj.position.y+=(.35-this.pitchObj.position.y)*Math.min(1,e*3)}_respawn(){this.killcamTarget=null,this._killerPos=null,this.dead=!1,this.hp=this.maxHp,this._iframes=Fs,this._damageTimer=0,this.root.position.copy(this.spawnPoint),this.root.rotation.y=this.spawnYaw??0,this.velocity.set(0,0,0),this._deathEl&&this._deathEl.classList.remove(`visible`),this._vignetteEl&&(this._vignetteEl.style.opacity=0),this._updateHealthHUD(),this.onRespawn?.()}_updateHealthHUD(){let e=this.hp/this.maxHp;if(this._hpBarEl){this._hpBarEl.style.transform=`scaleX(${e})`;let t=e>.5?`#55ff88`:e>.25?`#ffaa00`:`#ff3322`;this._hpBarEl.style.background=t}this._hpTextEl&&(this._hpTextEl.textContent=this.hp,this._hpTextEl.style.color=e<=.25?`#ff3322`:`#fff`)}_initPointerLock(e){e.addEventListener(`click`,()=>document.body.requestPointerLock()),document.addEventListener(`pointerlockchange`,()=>{this.locked=document.pointerLockElement===document.body,e.classList.toggle(`hidden`,this.locked)}),document.addEventListener(`mousemove`,e=>{if(!this.locked||this.dead)return;let t=this.gunFeel?this.gunFeel.adsProgress:+!!this.isADS,n=1+((this.weapon?.adsZoom??1)-1)*t,r=As*(this.mouseSensitivity??1)*n,i=this.invertY?-e.movementY:e.movementY;this.root.rotation.y-=e.movementX*r,this.pitchObj.rotation.x=Math.max(-Math.PI/2,Math.min(Math.PI/2,this.pitchObj.rotation.x-i*r))})}_initInput(){document.addEventListener(`keydown`,e=>{let t=e.repeat||this.keys[e.code];if(this.keys[e.code]=!0,this.dead)return;if(!t&&(e.code===`ShiftLeft`||e.code===`ShiftRight`||e.code===`KeyW`)){let t=performance.now(),n=e.code===`KeyW`?`w`:`shift`;this._lastTapKey===n&&t-this._lastShiftTap<320&&this._tacCharge>.5&&(this._tacArmed=!0),this._lastTapKey=n,this._lastShiftTap=t}!t&&(e.code===`KeyC`||e.code===`ControlLeft`)&&this.isSprinting&&this.onGround&&this._slideCd<=0&&(this._slideTimer=Ss,this._slideCd=1.6,this._slideDir.set(this.velocity.x,0,this.velocity.z).normalize());let n=this.inZeroG?hs:ps;e.code===`Space`&&this.onGround&&(this.velocity.y=n,this.onGround=!1),e.code===`KeyR`&&this.weapon?.startReload(),e.code===`KeyE`&&this.onAbility?.(),e.code===`KeyQ`&&this.ultReady&&this.onUltimate?.()}),document.addEventListener(`keyup`,e=>{this.keys[e.code]=!1}),document.addEventListener(`mousedown`,e=>{e.button===0&&(this._firing=!0),e.button===2&&(this.isADS=!0)}),document.addEventListener(`mouseup`,e=>{e.button===0&&(this._firing=!1),e.button===2&&(this.isADS=!1)})}update(e){if(this.dead){this._deathTimer-=e,this._updateKillcam(e),this._countdownEl&&(this._countdownEl.textContent=Math.ceil(Math.max(0,this._deathTimer))),this._deathTimer<=0&&this._respawn();return}if(this._iframes>0&&(this._iframes-=e),this._sinceHurt+=e,this.regen&&this.hp<this.maxHp&&this._sinceHurt>Ms&&(this.hp=Math.min(this.maxHp,this.hp+this.maxHp*Ns*e),this._updateHealthHUD()),this._dirTimer>0&&(this._dirTimer-=e,this._dirEl&&(this._dirEl.style.opacity=String(Math.min(1,this._dirTimer/.5)))),this._vignetteEl){if(this._damageTimer>0){this._damageTimer-=e;let t=this._damageTimer/Is*.7;this._vignetteEl.style.opacity=t}else if(this.hp<=30){let e=.18+.12*Math.sin(performance.now()*.005);this._vignetteEl.style.opacity=e}else this._vignetteEl.style.opacity=0}if(this.weapon){let t=this.gunFeel;t&&t.weapon!==this.weapon&&t.attach(this.weapon),t?.update(e,this);let n=this._firing&&this.locked&&(!t||t.canFire());if(this.locked||this.weapon.cancel?.(),this.weapon.setTrigger?.(n),this.weapon.update(e),n||this.locked&&this.weapon.wantsFire){let e=t?t.fire(this):this.weapon.tryFire();e&&(this.onShot?.(e),e.hit&&this.onHit&&this.onHit(e))}}this._slideCd>0&&(this._slideCd-=e),this._slideTimer>0&&(this._slideTimer-=e);let t=this._slideTimer>0&&this.onGround,n=!t&&!!(this.keys.KeyC||this.keys.ControlLeft),r=!n&&!t&&!this._firing&&!this.isADS&&!!(this.keys.ShiftLeft||this.keys.ShiftRight)&&!!(this.keys.KeyW||this.keys.KeyA||this.keys.KeyS||this.keys.KeyD);r&&!this._wasSprinting&&performance.now()-this._lastShiftTap>320&&(this._tacArmed=!1);let i=r&&this._tacArmed&&this._tacCharge>0;i?this._tacCharge-=e:(r||(this._tacArmed=!1),this._tacCharge=Math.min(bs,this._tacCharge+e*bs/xs)),r&&this.gunFeel&&(this.gunFeel.tacticalSprintPenalty=i?1.8:1),this._wasSprinting=r,this.isCrouching=n||t,this.isSprinting=r,this.isTacSprint=i,this.isSliding=t;let a=t?ws:n?ks:Os;this.pitchObj.position.y+=(a-this.pitchObj.position.y)*Math.min(e*(t?20:14),1);let o=gs*this.moveSpeedMult;if(r&&(o*=_s*(i?ys:1)),n&&(o*=vs),this.weapon?.isHeavyFiring&&(o*=.5),this.gunFeel&&(o*=this.gunFeel.moveMult),t){let e=this._slideTimer/Ss,t=gs*this.moveSpeedMult*(vs+(_s*Cs-vs)*e);this.velocity.x=this._slideDir.x*t,this.velocity.z=this._slideDir.z*t}let s=+!!this.keys.KeyD-!!this.keys.KeyA,c=+!!this.keys.KeyS-!!this.keys.KeyW,l=s!==0||c!==0,u=this._moveDir.set(s,0,c);l&&(u.normalize(),this._moveEuler.set(0,this.root.rotation.y,0),u.applyEuler(this._moveEuler));let d=this.inZeroG?ms:this.moonGravity??fs;if(!t){if(this.onGround){let t=Math.min(Ts*e,1);this.velocity.x+=(u.x*o-this.velocity.x)*t,this.velocity.z+=(u.z*o-this.velocity.z)*t}else if(l){this.velocity.x+=u.x*Es*e,this.velocity.z+=u.z*Es*e;let t=Math.hypot(this.velocity.x,this.velocity.z);t>Ds&&(this.velocity.x*=Ds/t,this.velocity.z*=Ds/t)}}this.velocity.y-=d*e;let f=this.root.position.x,p=this.root.position.z,m=this.root.position.y;this.root.position.x+=this.velocity.x*e,this.root.position.z+=this.velocity.z*e,this.root.position.y+=this.velocity.y*e,this.walkableZones&&(this._inZone(this.root.position.x,this.root.position.z)||(this.root.position.x=f,this.velocity.x=0,this._inZone(this.root.position.x,this.root.position.z)||(this.root.position.z=p,this.velocity.z=0)));let h=this.root.position,g=this.nav;g&&!g.solidAt(f,p,m,js)&&(g.solidAt(h.x,p,m,js)&&(h.x=f,this.velocity.x=0),g.solidAt(h.x,h.z,m,js)&&(h.z=p,this.velocity.z=0));let _=g?g.floorAt(h.x,h.z,m,js):0;if(g&&this.velocity.y>0){let e=g.ceilingAt(h.x,h.z,m,js)-Os-.1;h.y>e&&(h.y=Math.max(_,e),this.velocity.y=0)}if(h.y<=_?(h.y=_,this.velocity.y=0,this.onGround=!0):this.onGround=!1,this.root.position.y<-30&&(this.root.position.copy(this.spawnPoint),this.velocity.set(0,0,0)),this._stateEl){let e=[];this.onGround||e.push(`AIRBORNE`),this.isSprinting&&e.push(`SPRINT`),this.isCrouching&&e.push(`CROUCH`),this._stateEl.textContent=e.join(`  ·  `)}this._zeroGEl&&this._zeroGEl.classList.toggle(`visible`,this.inZeroG)}_inZone(e,t){let n=js;return this.walkableZones.some(r=>e>=r.xMin+n&&e<=r.xMax-n&&t>=r.zMin+n&&t<=r.zMax-n)}},Rs=()=>!1;function zs(e){Rs=e}function Bs(e){return!!e&&Rs(e)}var Vs=150,Hs=null;function Us(e){Hs=e}var Ws={value:1};function Gs(e){let t=e=>Math.tan(e*Math.PI/360);return Ws.value=t(e)/t(56)}function Ks(e){return e.onBeforeCompile=e=>{e.uniforms.gunZoom=Ws,e.vertexShader=`uniform float gunZoom;\n${e.vertexShader}`,e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
  gl_Position.xy *= gunZoom;
  gl_Position.z = -gl_Position.w + (gl_Position.z + gl_Position.w) * 0.1;`)},e.customProgramCacheKey=()=>`gun-near-depth`,e}function qs(e,{rough:t=.5,metalness:n=.7,env:r=.9}={}){return Ks(new at({color:e,roughness:t,metalness:n,envMap:Hs,envMapIntensity:r}))}function Js(e,t=2){return Ks(new at({color:0,emissive:e,emissiveIntensity:t,roughness:1}))}function Ys(e,{additive:t=!1,opacity:n=1}={}){return Ks(new z({map:e,transparent:!0,opacity:n,depthWrite:!1,toneMapped:!1,side:2,blending:t?2:1}))}function Xs(e,t=tt){let n=new t;if(Array.isArray(e))return e.forEach(([e,t],r)=>r?n.lineTo(e,Vs-t):n.moveTo(e,Vs-t)),n.closePath(),n;let r=e.match(/[MLHVQZ]|-?[\d.]+/g),i=``,a=0,o=0,s=()=>Number(r.shift());for(;r.length;)if(/[A-Z]/.test(r[0])&&(i=r.shift()),i===`Z`)n.closePath();else if(i===`Q`){let e=s(),t=s();a=s(),o=s(),n.quadraticCurveTo(e,Vs-t,a,Vs-o)}else i===`H`?a=s():(i===`V`||(a=s()),o=s()),i===`M`?(n.moveTo(a,Vs-o),i=`L`):n.lineTo(a,Vs-o);return n}var Zs=(e,t,n)=>e+(t-e)*n,Qs=class{constructor(){this.root=new x,this._batches=new Map,this._owned=[]}group(e=this.root,t=[0,Vs,0]){let n=new x;return n.position.set(t[0],Vs-t[1],t[2]??0),n.userData.pivot=n.position.clone(),e.add(n),n}add(e,t,n=this.root){let r=new N;for(let e=n;e&&e!==this.root;e=e.parent)r.add(e.position);e.translate(-r.x,-r.y,-r.z);let i=e.index?e.toNonIndexed():e;i!==e&&e.dispose();for(let e of Object.keys(i.attributes))[`position`,`normal`,`uv`].includes(e)||i.deleteAttribute(e);this._batches.has(n)||this._batches.set(n,new Map);let a=this._batches.get(n);a.has(t)||a.set(t,[]),a.get(t).push(i)}plate(e,t,n,{z:r=0,bevel:i=2.5,holes:a=[],group:o,round:s=1}={}){let l=Xs(e);l.holes=a.map(e=>Xs(e,Mt));let u=Math.min(i,t*.45),d=new c(l,{depth:t-2*u,bevelEnabled:u>0,bevelThickness:u,bevelSize:u,bevelOffset:-u,bevelSegments:s,curveSegments:10});d.translate(0,0,r-(t-2*u)/2),this.add(d,n,o)}box(e,t,n,r,i,a,{z:o=0,rot:s=0,tilt:c=0,group:l}={}){let u=new P(n,r,i);c&&u.rotateX(c),s&&u.rotateZ(s),u.translate(e+n/2,Vs-(t+r/2),o),this.add(u,a,l)}tube(e,t,n,r,i,{z:a=0,r2:o=r,seg:s=20,open:c=!1,group:l}={}){let u=new f(o,r,n,s,1,c);u.rotateZ(-Math.PI/2),u.translate(e+n/2,Vs-t,a),this.add(u,i,l)}ring(e,t,n,r,i,{z:a=0,seg:o=28,group:s}={}){let c=new de(n,r,8,o);c.rotateY(Math.PI/2),c.translate(e,Vs-t,a),this.add(c,i,s)}disc(e,t,n,r,i,{z:a=0,seg:o=30,group:s}={}){let c=new f(n,n,r,o);c.rotateX(Math.PI/2),c.translate(e,Vs-t,a),this.add(c,i,s)}hoop(e,t,n,r,i,{z:a=0,seg:o=30,from:s=0,arc:c=Math.PI*2,group:l}={}){let u=new de(n,r,8,o,c);u.rotateZ(s),u.translate(e,Vs-t,a),this.add(u,i,l)}bolts(e,t,n,{r=3.2,group:i}={}){for(let[a,o]of e)for(let e of[-1,1]){let s=new f(r,r,2,10);s.rotateX(Math.PI/2),s.translate(a,Vs-o,e*t),this.add(s,n,i)}}pipe(e,t,n,{group:r,seg:i=18,round:a=8,squash:o=1,caps:s=!0,r2:c=t}={}){let l=e.map(([e,t,n=0])=>new N(e,Vs-t,n)),u=new Ee(l),d=new Lt(u,i,1,a,!1),f=d.attributes.position,p=new N;for(let e=0;e<=i;e++){let n=u.getPointAt(e/i),r=Zs(t,c,e/i);for(let t=0;t<=a;t++){let i=e*(a+1)+t;p.fromBufferAttribute(f,i).sub(n).multiplyScalar(r),f.setXYZ(i,n.x+p.x,n.y+p.y,n.z+p.z*o)}}if(o!==1&&d.computeVertexNormals(),this.add(d,n,r),s)for(let[e,i]of[[l[0],t],[l[l.length-1],c]])this.ball(e.x,Vs-e.y,e.z,i,n,{group:r,sz:o})}ball(e,t,n,r,i,{group:a,sx:o=1,sy:s=1,sz:c=1}={}){let l=new j(r,14,10);l.scale(o,s,c),l.translate(e,Vs-t,n),this.add(l,i,a)}shell(e,t,{group:n,steps:r=6,seg:i=22,z:a=0}={}){let o=e.map(([e,t,n,r])=>({x:e,c:Vs-(t+n)/2,h:Math.abs(n-t)/2,w:r})),s=e=>new Ee(o.map(t=>new N(t.x,t[e]*1,0)),!1,`centripetal`),c=s(`c`),l=s(`h`),u=s(`w`),d=(o.length-1)*r,f=[];for(let e=0;e<=d;e++){let t=e/d;f.push({x:c.getPoint(t).x,c:c.getPoint(t).y,h:Math.max(.05,l.getPoint(t).y),w:Math.max(.05,u.getPoint(t).y)})}let p=[],m=[],h=[];for(let[e,t]of f.entries())for(let n=0;n<=i;n++){let r=n/i*Math.PI*2,o=Math.cos(r),s=Math.sin(r),c=e=>Math.sign(e)*Math.abs(e)**.86;p.push(t.x,t.c+c(s)*t.h,a+c(o)*t.w),m.push(e/d,n/i)}for(let e=0;e<d;e++)for(let t=0;t<i;t++){let n=e*(i+1)+t,r=n+i+1;h.push(n,r,n+1,r,r+1,n+1)}for(let[e,t]of[[0,!0],[d,!1]]){let n=f[e],r=p.length/3;p.push(n.x,n.c,a),m.push(0,0);for(let n=0;n<i;n++){let a=e*(i+1)+n;t?h.push(r,a,a+1):h.push(r,a+1,a)}}let g=new ft;g.setAttribute(`position`,new ye(p,3)),g.setAttribute(`uv`,new ye(m,2)),g.setIndex(h),g.computeVertexNormals();let _=g.attributes.normal;for(let e=0;e<=d;e++){let t=e*(i+1),n=t+i,r=new N(_.getX(t)+_.getX(n),_.getY(t)+_.getY(n),_.getZ(t)+_.getZ(n)).normalize();_.setXYZ(t,r.x,r.y,r.z),_.setXYZ(n,r.x,r.y,r.z)}return this.add(g,t,n),(e,t)=>{let n=f.findIndex(t=>t.x>=e);n<1&&(n=n<0?f.length-1:1);let r=f[n-1],i=f[n],a=Math.min(1,Math.max(0,(e-r.x)/Math.max(1e-6,i.x-r.x))),o=Math.min(1,Math.abs(Vs-t-Zs(r.c,i.c,a))/Zs(r.h,i.h,a));return Zs(r.w,i.w,a)*(1-o**(2/.86))**.43}}inlay(e,t,n,r,{group:i,lift:a=.4}={}){for(let o of[-1,1])this.pipe(e.map(([e,n])=>[e,n,o*(t(e,n)+a)]),n,r,{group:i,seg:28,round:6})}picture(e,t,n,{x:r,y:i,z:a=0,side:o=0,group:s=this.root}={}){let c=new R(new jt(t,n),e),l=new N;for(let e=s;e&&e!==this.root;e=e.parent)l.add(e.position);return c.position.set(r-l.x,Vs-i-l.y,a-l.z),o<0&&(c.rotation.y=Math.PI),s.add(c),this._owned.push(c.geometry),c}own(e){return this._owned.push(e),e}finish(){for(let[e,t]of this._batches)for(let[n,r]of t){let t=lt(r,!1);r.forEach(e=>e.dispose());let i=new R(t,n);i.frustumCulled=!1,e.add(i),this._owned.push(t)}this._batches.clear();let e=new Set;return this.root.traverse(t=>{t.material&&e.add(t.material)}),this._owned.push(...e),this}dispose(){for(let e of this._owned)e.dispose();this._owned.length=0,this.root.removeFromParent()}};function $s(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}function ec(e){let t=new Ke(e);return t.colorSpace=he,t.anisotropy=4,t}function tc(e,t,n=`#c9d5ea`){let r=$s(256,96),i=r.getContext(`2d`);if(i.fillStyle=n,i.globalAlpha=.85,i.save(),i.translate(44,48),i.scale(3.6,3.6),e===`fox`){i.beginPath();for(let[e,t]of[[-9,-9],[-4,-4],[4,-4],[9,-9],[8,1],[0,9],[-8,1]])i.lineTo(e,t);i.fill(),i.globalCompositeOperation=`destination-out`,i.globalAlpha=1;for(let e of[-1,1])i.beginPath(),i.moveTo(5*e,0),i.lineTo(1.5*e,2),i.lineTo(4.5*e,2.6),i.fill()}else{let e=(e,t,n,r)=>{i.beginPath(),i.ellipse(e,t,n,r,0,0,7),i.fill()};e(0,3,5,4),e(-6,-2,2,2.2),e(-2.3,-5,2,2.3),e(2.3,-5,2,2.3),e(6,-2,2,2.2)}return i.restore(),i.font=`700 34px Helvetica, Arial, sans-serif`,i.textBaseline=`middle`,i.fillStyle=n,i.globalAlpha=.75,i.fillText(t,96,50),ec(r)}var nc=class{constructor(e,{holo:t=!1}={}){this.c=$s(256,128),this.tex=ec(this.c),this.color=e,this.holo=t,this._last=``}set(e,t,n=null){let r=n===null?-1:Math.floor(n*12),i=`${e}/${t}/${r}/${this.color}`;if(i===this._last)return;this._last=i;let a=this.c.getContext(`2d`),o=e<=t*.25&&r<0?`#ff4b3a`:this.color;a.clearRect(0,0,256,128),this.holo||(a.fillStyle=`#02090e`,a.fillRect(0,0,256,128),a.globalAlpha=.16,a.fillStyle=o,a.fillRect(0,0,256,128),a.globalAlpha=1),a.shadowColor=o,a.shadowBlur=14,a.fillStyle=o,a.textAlign=`center`,a.textBaseline=`middle`,a.font=`700 84px Menlo, Consolas, monospace`,a.fillText(r>=0?`··`:String(e).padStart(2,`0`),128,54),a.shadowBlur=0;let s=r>=0?r/12:Math.min(1,e/t);for(let e=0;e<12;e++)a.globalAlpha=e<Math.round(s*12)?1:.2,a.fillRect(17+e*19,104,14,12);a.globalAlpha=1,this.tex.needsUpdate=!0}dispose(){this.tex.dispose()}};function rc(){let e=$s(128,128),t=e.getContext(`2d`);t.translate(64,64);let n=t.createRadialGradient(0,0,0,0,0,62);n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.2,`rgba(255,255,255,.75)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n;for(let e=0;e<6;e++)t.rotate(Math.PI/3),t.beginPath(),t.moveTo(0,-9),t.lineTo(e%2?62:44,0),t.lineTo(0,9),t.fill();return t.beginPath(),t.arc(0,0,26,0,7),t.fill(),ec(e)}var ic=e=>e*e*(3-2*e),ac=(e,t,n)=>ic(Math.min(1,Math.max(0,(e-t)/(n-t)))),oc=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),sc=class{constructor(e,t){this.model=t,this.camera=e,this._k=1,this.pose=new x,this.pose.add(t.kit.root),t.kit.root.scale.setScalar(t.scale),t.kit.root.rotation.y=Math.PI/2,e.add(this.pose),this.muzzle=new Ft,t.muzzleParent.add(this.muzzle),this.muzzle.position.copy(t.muzzle),this.light=new ge(t.flashColor,0,3),this.flashTex=rc(),this.flashes=[0,Math.PI/2].map(e=>{let n=new R(new jt(150,110),Ys(this.flashTex,{additive:!0}));return n.material.color.set(t.flashColor),n.rotation.set(e,0,0),n.visible=!1,this.muzzle.add(n),n});let n=new R(new jt(110,110),this.flashes[0].material);n.rotation.y=Math.PI/2,n.visible=!1,this.muzzle.add(n),this.flashes.push(n),this.pose.add(this.light),this.light.position.set(t.hip.x,t.hip.y,-.75),this._kick=0,this._kickV=0,this._rise=0,this._flash=0,this._sprint=0,this._draw=1,this._bob=0,this._bobAmt=0,this._lastYaw=null,this._lagX=0,this._time=0,this.update(0,{ads:0,ammo:0,mag:1})}fire(){this._kickV+=this.model.kick??3.2,this._rise=Math.min(1,this._rise+.5),this._flash=1;let e=.75+Math.random()*.5;this.flashes.forEach(t=>{t.scale.setScalar(e)}),this.flashes[2].rotation.x=Math.random()*Math.PI,this.model.fire?.()}muzzleWorld(e=new N){return this.camera.worldToLocal(this.muzzle.getWorldPosition(e)),e.x*=this._k,e.y*=this._k,this.camera.localToWorld(e)}update(e,t){let n=this.model,r=ic(t.ads??0);this._time+=e,this._k=Gs(this.camera.fov),this._sprint=oc(this._sprint,+!!t.sprinting,10,e),this._draw=oc(this._draw,0,9,e),this._rise=oc(this._rise,0,14,e),this._flash=Math.max(0,this._flash-e/.05);let i=Math.max(1,Math.ceil(e/.008)),a=e/i;for(let e=0;e<i;e++)this._kickV+=(-620*this._kick-38*this._kickV)*a,this._kick+=this._kickV*a;let o=this._kick*(1-r*.45),s=t.onGround===!1?0:Math.min(1,(t.speed??0)/8);this._bobAmt=oc(this._bobAmt,s,8,e),this._bob+=e*(t.sprinting?12:8.5);let c=t.reducedMotion?.25:1,l=this._bobAmt*c*(1-r*.88),u=Math.cos(this._bob)*.0065*l*(1+this._sprint),d=-Math.abs(Math.sin(this._bob))*.007*l*(1+this._sprint);if(t.yaw!==void 0){let n=this._lastYaw===null?0:t.yaw-this._lastYaw;n=Math.atan2(Math.sin(n),Math.cos(n)),this._lastYaw=t.yaw,this._lagX=oc(this._lagX,Math.max(-.03,Math.min(.03,(e?n/e:0)*.006)),12,e)*c}let f=Math.sin(this._time*1.5)*.0014*(1-r*.8)*c,p=t.reloading?t.reload??0:0,m=t.reloading?ac(p,0,.16)*(1-ac(p,.84,1)):0,h=this.pose,g=this._sprint*(1-r),_=ic(this._draw);h.position.lerpVectors(n.hip,n.ads,r),h.position.x+=u+this._lagX*(1-r*.8)-m*.035-g*.05,h.position.y+=d+f-_*.22-g*.035+m*.02,h.position.z+=o+_*.05,h.rotation.set((n.pitch??.05)*(1-r)+this._rise*.028*(1-r*.7)-_*.7-g*.2+m*.16,(n.yaw??.13)*(1-r)+g*.62+this._lagX*1.6,g*.16-m*.42),n.reload(t.reloading?p:-1,!!t.tactical),n.tick(e,t,this),n.fullScope&&(n.kit.root.visible=(t.ads??0)<=.85);let v=this._flash>0;for(let e of this.flashes)e.visible=v,e.material.opacity=this._flash;this.light.intensity=this._flash*1.1}dispose(){this.model.kit.dispose(),this.flashes.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),this.flashTex.dispose(),this.light.dispose(),this.pose.removeFromParent()}};function lc(){return{glove:qs(2303534,{rough:.82,metalness:.05,env:.6}),armour:qs(4015704,{rough:.55,metalness:.6}),fur:qs(11817754,{rough:.95,metalness:0,env:.5}),furTip:qs(13208149,{rough:.95,metalness:0,env:.5}),sleeve:qs(1911367,{rough:.7,metalness:.15,env:.7})}}function uc(e,t,n,r,i){let a=e=>n.map((t,n)=>t+(r[n]-t)*e);e.pipe([n,a(.12)],25,t.glove,{group:i,round:14});let o=r.map((e,t)=>e-n[t]),s=Math.hypot(...o),c=o.map(e=>e/s),l=Math.abs(c[1])>.9?[1,0,0]:[0,1,0],u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],d=u(c,l),f=Math.hypot(...d);d=d.map(e=>e/f);let p=u(c,d);e.pipe([a(.1),a(.155),a(.21)],30,t.fur,{group:i,round:18,seg:8,r2:33});for(let n=0;n<3;n++)for(let r=0;r<30;r++){let o=(r+n/3)/30*Math.PI*2,s=Math.cos(o),l=Math.sin(o),u=a(.2-n*.045),f=32-n*1.5,m=11+(r*7+n*3)%5*1.5,h=(e,t)=>u.map((n,r)=>n+(d[r]*s+p[r]*l)*e-c[r]*t);e.pipe([h(f-3,-6),h(f+2.5,3),h(f+1,m)],4.6,n===2?t.furTip:t.fur,{group:i,seg:4,round:5,r2:.5,caps:!1})}e.pipe([a(.2),a(.6),r],31,t.sleeve,{group:i,round:16,r2:44});let m=e=>a(e).map((e,t)=>e+(t===1?-22:t===2?-Math.sign(r[2]||1)*10:0));e.pipe([m(.32),m(.5),m(.72)],17,t.armour,{group:i,round:10,r2:20})}function dc(e,t,{x:n,y:r,halfW:i=18,lean:a=18,group:o,trigger:s=[54,-6]}){let c={group:o,round:10,seg:14},l=i;e.pipe([[n-14,r+6,l+5],[n-20,r+34,l+5],[n-26,r+62,l+2]],17,t.glove,{...c}),e.pipe([[n-26,r+4,2],[n-33,r+34,4],[n-38,r+64,6]],18,t.glove,{...c}),e.plate([[n-30,r+2],[n-2,r-4],[n-6,r+46],[n-38,r+52]],8,t.armour,{z:l+22,bevel:3,group:o});for(let i=0;i<3;i++){let s=r+26+i*20,u=n-a/3.6*i;e.pipe([[u-2,s,l+10],[u+24,s-2,l+6],[u+34,s-2,0],[u+24,s,-l-6],[u+2,s+2,-l-10]],10.5-i*.6,t.glove,{...c,seg:20}),e.ball(u+29,s-2,l+2,9,t.armour,{group:o,sx:.9,sy:.9})}s?e.pipe([[n-2,r+6,l+12],[n+24,r+2,l+10],[n+s[0]-6,r+12+s[1],l-2],[n+s[0],r+14+s[1],0]],9,t.glove,{...c,r2:8}):e.pipe([[n-2,r+6,l+10],[n+24,r+5,l+6],[n+35,r+5,0],[n+24,r+6,-l-6],[n+2,r+8,-l-10]],10.5,t.glove,{...c,seg:20}),e.pipe([[n-34,r+10,-2],[n-26,r-2,-l-8],[n-2,r-4,-l-11],[n+22,r-2,-l-9]],10.5,t.glove,{...c,r2:9}),e.ball(n-24,r-4,-l-10,9.5,t.armour,{group:o,sy:.8}),uc(e,t,[n-54,r+66,22],[n-250,r+250,120],o)}function fc(e,t,{x:n,y:r,halfW:i=22,group:a}){let o={group:a,round:10,seg:14},s=i;e.pipe([[n-34,r+14,-8],[n,r+13,-2],[n+34,r+11,0]],17,t.glove,{...o}),e.pipe([[n-34,r+20,-20],[n+24,r+16,-18]],15,t.glove,{...o});for(let i=0;i<4;i++){let c=n-30+i*22;e.pipe([[c,r+14,-4],[c+2,r+12,s+2],[c+3,r-10,s+11],[c+1,r-32,s+6]],10.5-Math.abs(i-1.5)*.6,t.glove,{...o,seg:18}),e.ball(c+2,r+6,s+9,9,t.armour,{group:a})}e.pipe([[n-36,r+14,-24],[n-22,r-2,-s-10],[n+4,r-20,-s-8],[n+24,r-26,-s-5]],11.5,t.glove,{...o,r2:9.5}),e.ball(n-14,r-8,-s-12,10,t.armour,{group:a,sy:.85}),e.plate([[n-44,r+4],[n+10,r+8],[n+6,r+30],[n-40,r+32]],7,t.armour,{z:-s-13,bevel:3,group:a}),uc(e,t,[n-62,r+34,-26],[n-300,r+190,-190],a)}function pc(e,t,n){let r=([e,t,n=0])=>[e,t,-n];dc({pipe:(t,n,i,a)=>e.pipe(t.map(r),n,i,a),ball:(t,n,r,i,a,o)=>e.ball(t,n,-r,i,a,o),plate:(t,n,r,i)=>e.plate(t,n,r,{...i,z:-(i.z??0)})},t,{trigger:null,...n})}var mc=2073343,hc=14723646,gc=.00108;function _c(){let e=new Qs,t=qs(3554893,{rough:.5}),n=qs(1514275,{rough:.58}),r=qs(5002857,{rough:.48}),i=qs(4147028,{rough:.42,metalness:.9}),a=qs(1316379,{rough:.9,metalness:.05,env:.5}),o=qs(7108234,{rough:.4,metalness:.9}),s=qs(329224,{rough:1,metalness:0,env:.1}),c=Js(mc,2.2),l=Js(mc,2.2);e.plate([[40,128],[78,118],[196,126],[196,150],[112,158],[98,222],[56,226],[36,206]],30,n,{bevel:5,holes:[[[74,150],[104,148],[92,204],[62,208]]]}),e.plate([[28,124],[46,122],[50,228],[32,230]],34,a,{bevel:4}),e.plate([[84,112],[176,118],[176,130],[84,126]],24,a,{bevel:4}),e.plate([[186,112],[214,98],[438,98],[456,112],[456,168],[436,186],[256,186],[230,172],[190,166]],40,t,{bevel:6}),e.plate([[236,172],[250,150],[330,150],[344,138],[448,138],[448,166],[433,180],[258,180]],46,r,{bevel:2}),e.plate([[196,114],[216,102],[326,102],[326,120],[214,120],[214,150],[196,150]],45,n,{bevel:2}),e.bolts([[206,118],[426,172],[270,172],[438,146]],23,o),e.box(214,92,228,6,22,n);for(let t=0;t<20;t++)e.box(217+t*11.2,87,6.5,6,24,n);for(let t of[-1,1])e.plate([[348,106],[424,106],[424,124],[358,124]],4,s,{z:t*20.5,bevel:0});let u=e.group();e.box(362,109,52,12,46,i,{group:u}),e.box(366,112,22,4,47.5,c,{group:u}),e.box(398,111,12,7,64,o,{group:u});let d=Array.from({length:7},(e,t)=>{let n=474+t*18;return[[n,122],[n+10,122],[n+4,156],[n-6,156]]}),p=[[440,106],[596,110],[616,124],[612,158],[590,172],[452,176]];for(let t of[-1,1])e.plate(p,7,r,{z:t*19,bevel:2,holes:d});e.plate([[440,106],[596,110],[616,124],[616,130],[594,117],[440,113]],34,n,{bevel:2}),e.plate([[446,165],[590,162],[612,150],[612,158],[590,172],[452,176]],34,n,{bevel:2}),e.box(444,112,5,56,33,n),e.tube(448,139,160,8,i);for(let t=0;t<12;t++)e.ring(462+t*12,139,11.5,3,l);e.bolts([[449,118],[602,130],[449,166],[598,156]],23,o),e.box(452,104,138,4,18,n);let m=e.group();e.tube(540,144,136,7.5,i,{group:m}),e.tube(618,144,12,11,n,{group:m});let h=(t,n,r,i)=>{for(let a=0;a<r;a++)e.box(n+a*i,136,6,17,32,s,{group:t})},g=e.group(m),_=e.group(m),v=e.group(m);e.plate([[668,130],[716,130],[720,134],[720,154],[716,158],[668,158]],28,n,{bevel:4,group:g}),h(g,680,3,13),e.tube(664,144,60,19,n,{group:_}),e.ring(672,144,18,3,o,{group:_}),e.ring(716,144,18,3,c,{group:_}),e.plate([[664,131],[752,131],[758,136],[758,152],[752,157],[664,157]],27,n,{bevel:4,group:v}),h(v,676,5,15),e.box(664,128,92,3,8,o,{group:v}),e.tube(719,144,2.5,6,s,{group:m});for(let t of[-1,1])e.plate([[228,88],[232,62],[248,50],[300,50],[306,88]],4,n,{z:t*19,bevel:1});e.box(246,47,56,5,42,n),e.box(228,84,78,5,42,n);for(let t of[-1,1])e.box(299,56,4,22,1.5,c,{z:t*16.5});e.bolts([[266,78]],21.5,o,{r:4}),e.plate([[262,182],[308,182],[291,232],[284,274],[234,268],[256,214]],32,a,{bevel:7,round:2}),e.pipe([[312,184],[312,210],[320,215],[350,215],[366,203],[368,184]],3.2,n,{caps:!1});let y=e.group(e.root,[336,186]);e.pipe([[334,184],[330,196],[337,207]],3,o,{group:y});let b=e.group();e.plate([[378,172],[432,172],[446,270],[396,282],[384,240]],26,n,{bevel:4,group:b});for(let t=0;t<3;t++)e.plate([[385,204+t*20],[436,192+t*20],[437,196+t*20],[386,208+t*20]],28.5,s,{bevel:0,group:b});e.box(402,258,28,5,28.5,c,{group:b,rot:.2});let x=e.group(b),S=e.group(b);e.plate([[394,276],[450,264],[454,282],[398,294]],31,o,{bevel:3,group:x}),e.pipe([[404,288],[412,308],[442,302],[446,280]],4,a,{group:x});{let t=new f(44,44,46,28);t.rotateX(Math.PI/2),t.translate(418,-110,0),e.add(t,n,S);for(let t of[-1,1]){let n=new de(30,3,8,30);n.translate(418,-110,t*23.5),e.add(n,c,S)}}let C=e.group(),w=e.group();e.plate([[570,168],[598,166],[594,230],[588,238],[574,238],[568,230]],24,a,{bevel:6,round:2,group:C}),e.plate([[546,170],[604,164],[606,176],[580,206],[566,206]],22,a,{bevel:5,group:w});let T=lc(),E=e.group(),D=e.group();dc(e,T,{x:280,y:186,group:D}),fc(e,T,{x:506,y:172,group:E});let O=new nc(`#39b6ff`);e.own(O);let ee=Ys(O.tex),k=Ys(e.own(tc(`fox`,`MR-01`)));for(let t of[-1,1])e.box(254,122,60,34,3,s,{z:t*22}),e.picture(ee,52,26,{x:284,y:139,z:t*24.5,side:t}),e.picture(k,64,24,{x:396,y:154,z:t*24,side:t});e.plate([[190,112],[222,78],[228,82],[200,114]],40,n,{bevel:2});let A=e.picture(ee,34,22,{x:204,y:93,z:0});A.rotation.order=`YXZ`,A.rotation.set(-.82,-Math.PI/2,0),e.finish();let te={steel:t.color.clone(),light:r.color.clone(),trim:o.color.clone()},j=0;return{kit:e,scale:gc,hands:[E,D],hip:new N(.165,-.158,-.06),ads:new N(0,-83*gc,-.08),muzzle:new N(728,6,0),muzzleParent:m,flashColor:5814527,kick:2.6,display:O,parts:{barrel:m,bolt:u,mag:b,left:E,drum:S,quick:x,steady:C,fast:w,damper:_,brake:g,longBrake:v,trigger:y},fire(){u.userData.v=1,j=Math.min(1,j+.14)},reload(e,t){let n=e<0?0:ac(e,.14,.34)*(1-ac(e,.5,.7)),r=e<0?0:ac(e,.02,.16)*(1-ac(e,t?.76:.92,t?.92:1)),i=e<0||t?0:ac(e,.74,.82);b.position.set(-60*n,-250*n,-50*n),b.rotation.z=-.5*n,E.position.set(-92*r-60*n-18*i,-96*r*(1-i)-250*n+26*i,-50*n-12*i);let a=e<0||t?0:ac(e,.82,.88)*(1-ac(e,.9,.93));u.userData.pull=a,E.position.x-=34*a},tick(e,t){u.userData.v=Math.max(0,(u.userData.v??0)-e/.07),u.position.x=-34*Math.max(u.userData.v,u.userData.pull??0,!t.reloading&&t.ammo===0?.8:0),y.rotation.z=t.firing?-.28:0,j=Math.max(0,j-e*.9),l.emissiveIntensity=(1.2+j*3)*(t.ammo>0?1:.25),O.set(t.ammo,t.mag,t.reloading?t.reload:null)},setAttachments(e){m.position.x=e.barrel===`long_barrel`?44:e.barrel===`short_barrel`?-38:0,_.visible=e.muzzle===`recoil_damper`,v.visible=e.muzzle===`long_brake`,g.visible=!_.visible&&!v.visible,this.muzzleX=v.visible?764:728,C.visible=e.grip===`steady_grip`,w.visible=e.grip===`quick_grip`,x.visible=e.mag===`quick_mag`,S.visible=e.mag===`drum_mag`},skin:null,mastered:!1,setMastered(e){this.mastered=e,this.paint()},applySkin(e){this.skin=e?.tier===`Common`?null:e,this.paint()},paint(){let e=new B(this.skin?.body??0);r.color.copy(te.light),t.color.copy(te.steel),this.skin&&(r.color.lerp(e,.7),t.color.lerp(e,.35)),o.color.set(this.mastered?hc:te.trim),i.color.set(this.mastered?hc:4147028),k.color.set(this.mastered?16764778:16777215);let n=this.skin?.emissive??mc;c.emissive.set(n),l.emissive.set(n),O.color=this.skin?`#${new B(n).getHexString()}`:`#39b6ff`}}}var vc=30,yc=25,bc=50,xc=650,Sc=6e4/xc,Cc=1.8,wc=.4,Tc=[[0,0],[.004,0],[.005,.001],[.006,-.001],[.006,.002],[.007,-.002],[.007,.003],[.007,-.003],[.008,.002],[.008,.004],[.008,-.004],[.007,.003],[.007,-.003],[.007,.005],[.007,-.005],[.006,.004],[.006,-.004],[.006,.003],[.005,-.003],[.005,.005],[.005,-.005],[.005,.004],[.005,-.004],[.004,.003],[.004,-.003],[.004,.005],[.004,-.005],[.003,.003],[.003,-.003],[.003,0]],Ec=class{static info={damage:yc,rpm:xc,mag:vc};constructor(e,t,n,r){this.camera=e,this.pitchObj=t,this.rootObj=n,this.hitObjects=r,this.ammo=vc,this.magSize=vc,this.reloading=!1,this._reloadTimer=0,this._lastFireMs=0,this._shotsFired=0,this._timeSinceFire=999,this._recoilPitch=0,this._recoilYaw=0,this.adsZoom=.77,this._raycaster=new qe,this._raycaster.layers.enable(1),this._raycaster.far=400,this.view=new sc(e,_c())}get energyColor(){return 35071}dispose(){this.view.dispose()}tryFire(){let e=performance.now();if(e-this._lastFireMs<Sc||this.reloading)return null;if(this.ammo<=0)return this._startReload(),null;this._lastFireMs=e,this._timeSinceFire=0,this.ammo--;let[t,n]=Tc[Math.min(this._shotsFired,Tc.length-1)];return this._shotsFired++,this.pitchObj.rotation.x-=t,this.rootObj.rotation.y+=n,this._recoilPitch+=t,this._recoilYaw+=n,this.view.fire(),this._doRaycast()}startReload(){this._startReload()}get reloadProgress(){return this.reloading?1-this._reloadTimer/Cc:0}_doRaycast(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._raycaster.intersectObjects(this.hitObjects,!1).filter(e=>e.object.visible).filter(e=>!Bs(e.object.userData.dummy));if(e.length===0)return{hit:!1};let{object:t,point:n}=e[0],r=t.userData.dummy??null,i=t.userData.isHead===!0;return r?{hit:!0,isHeadshot:i,point:n,dummy:r,killed:r.takeDamage(i?bc:yc,i)}:{hit:!0,isHeadshot:!1,point:n,dummy:null}}_startReload(){this.reloading||this.ammo===this.magSize||(this.reloading=!0,this._reloadTimer=Cc,this._shotsFired=0)}update(e){if(this.reloading&&(this._reloadTimer-=e,this._reloadTimer<=0&&(this.ammo=this.magSize,this.reloading=!1)),this._timeSinceFire+=e,this._timeSinceFire>wc&&this._shotsFired>0&&(this._shotsFired=0),this._timeSinceFire>.08){let t=1-Math.exp(-20*e),n=this._recoilPitch*t;this.pitchObj.rotation.x+=n,this._recoilPitch-=n,Math.abs(this._recoilPitch)<5e-5&&(this.pitchObj.rotation.x+=this._recoilPitch,this._recoilPitch=0);let r=this._recoilYaw*t;this.rootObj.rotation.y-=r,this._recoilYaw-=r,Math.abs(this._recoilYaw)<5e-5&&(this.rootObj.rotation.y-=this._recoilYaw,this._recoilYaw=0)}}},Dc=16723919,Oc=2287359,kc=14723646,Ac=.00106;function jc(){let e=new Qs,t=qs(6625178,{rough:.62,metalness:.35}),n=qs(3542104,{rough:.62,metalness:.35}),r=qs(1180959,{rough:.7,metalness:.3,env:.4}),i=qs(8872137,{rough:.36,metalness:.9}),a=Js(Dc,1.3),o=Js(Oc,1.1),s=Js(Dc,1.5),c=Js(Dc,1.5),l=Js(16766710,1.2),u=e.shell([[150,148,158,3],[176,112,182,24],[226,88,189,34],[296,75,166,38],[360,72,134,36],[440,83,111,24],[520,114,118,2]],t);e.shell([[206,185,191,3],[262,178,209,22],[340,177,217,29],[420,182,214,25],[482,181,200,14],[520,177,180,2]],n),e.pipe([[58,204],[82,156],[126,124],[196,116]],21,t,{squash:.62,round:16,r2:13});for(let t of[-1,1])e.pipe([[60,196,t*13.4],[84,152,t*12.6],[146,120,t*10]],1.8,a);e.inlay([[176,146],[212,112],[262,98],[330,92]],u,2.4,o),e.inlay([[262,90],[246,122],[254,168]],u,1.6,r),e.inlay([[350,82],[328,106],[336,136]],u,1.6,r),e.plate([[214,92],[250,74],[400,66],[424,76],[400,80],[252,90]],14,r,{bevel:3});for(let t=0;t<5;t++)e.box(272+t*24,66-t*.8,12,5,8,i);let d=[[306,152],[330,132],[448,130],[474,150],[448,170],[330,172]];for(let t of[-1,1])e.plate(d,5,i,{z:t*27,bevel:1.5,holes:[[[316,152],[334,138],[444,136],[463,150],[444,164],[334,166]]]});e.plate(d,34,r,{bevel:1});let f=e.group();for(let t of[342,384,426])e.plate([[t-13,140],[t+9,140],[t+15,151],[t+9,162],[t-13,162],[t-7,151]],48,s,{bevel:2,group:f}),e.plate([[t-4,147],[t+5,147],[t+8,151],[t+5,155],[t-4,155],[t-1,151]],51,l,{bevel:.5,group:f});let p=e.group(),m=e.group(p,[480,110]),h=e.group(p,[480,190]),g=e.shell([[466,94,112,4],[500,90,128,15],[560,93,126,16],[630,103,123,12],[690,121,132,6],[728,137,139,1]],t,{group:m}),_=e.shell([[466,188,206,4],[500,172,210,15],[560,176,207,16],[630,178,196,12],[690,168,180,6],[728,161,163,1]],n,{group:h});e.inlay([[514,106],[600,108],[676,124]],g,1.8,o,{group:m}),e.inlay([[514,194],[600,194],[676,178]],_,1.8,a,{group:h}),e.tube(440,150,226,4,c,{group:p}),e.ball(676,150,0,9,l,{group:p});for(let t of[500,552,604])e.ring(t,150,11,2.4,i,{group:p});let v=e.group(p),y=e.group(p);e.ring(640,150,34,5,i,{group:v}),e.ring(654,150,31,2.5,o,{group:v});for(let t of[692,712,732])e.ring(t,150,13-(t-692)*.12,2.6,i,{group:y});e.tube(676,150,60,3,c,{group:y}),e.plate(`M250 190 Q262 244 214 284 Q196 286 186 274 Q214 236 206 186 Z`,32,n,{bevel:8,round:3}),e.pipe([[306,206],[298,226],[266,230],[250,214]],3,i,{caps:!1});let b=e.group(e.root,[278,202]);e.pipe([[276,200],[271,210],[278,220]],2.8,o,{group:b});let x=e.group(),S=e.group();e.plate(`M452 204 Q486 206 490 200 Q486 244 464 262 Q458 236 452 204 Z`,16,n,{bevel:5,round:2,group:x}),e.plate(`M440 208 Q480 206 506 192 Q492 226 462 230 Q448 222 440 208 Z`,14,t,{bevel:4,round:2,group:S});let C=e.group();e.shell([[316,208,216,5],[330,204,234,15],[362,204,238,17],[386,206,230,13],[398,210,218,4]],r,{group:C});for(let t of[-1,1])e.pipe([[332,224,t*15],[360,229,t*16],[384,224,t*12]],2.2,s,{group:C});let w=e.group(C),T=e.group(C);e.pipe([[340,236],[346,252],[372,252],[378,234]],3.4,i,{group:w});for(let t of[-1,1])e.ball(357,226,t*24,17,s,{group:T}),e.ball(357,226,t*18,19,r,{group:T,sz:.7});let E=lc(),D=e.group(),O=e.group();dc(e,E,{x:226,y:196,group:O,trigger:[50,0]}),fc(e,E,{x:430,y:214,halfW:24,group:D});let ee=new nc(`#ff7be4`,{holo:!0});e.own(ee);let k=Ys(ee.tex,{additive:!0}),A=e.picture(k,64,32,{x:196,y:74,z:-30});A.rotation.order=`YXZ`,A.rotation.set(-.35,-Math.PI/2-.12,0);let te=Ys(e.own(tc(`fox`,``,`#ecd6ff`)));for(let t of[-1,1])e.picture(te,56,21,{x:238,y:146,z:t*(u(222,146)+2.5),side:t});let j=e.group(e.root,[330,34]);e.ring(330,34,19,1.1,o,{group:j});for(let[t,n]of[[15,6],[47,6]])e.box(329,t,1.5,n,1.5,a,{group:j});for(let t of[-16,16])e.box(329,33.2,1.5,1.5,6,a,{z:t,group:j});e.finish();let ne={shell:t.color.clone(),deep:n.color.clone()},re=0,ie=1;return{kit:e,scale:Ac,hands:[D,O],hip:new N(.175,-.15,-.07),ads:new N(0,-116*Ac,-.08),muzzle:new N(696,0,0),muzzleParent:p,flashColor:16735452,kick:1.9,display:ee,parts:{barrel:p,upper:m,lower:h,cells:f,mag:C,left:D,ring:j,drum:T,quick:w,steady:x,fast:S,damper:v,longBrake:y,trigger:b},fire(){re=1},reload(e){let t=e>=0,n=t?ac(e,.16,.36)*(1-ac(e,.48,.66)):0,r=t?ac(e,.02,.16)*(1-ac(e,.74,.94)):0;C.position.set(-50*n,-240*n,-60*n),C.rotation.z=-.6*n,D.position.set(-72*r-50*n,-18*r-240*n,-60*n),ie=t?1-ac(e,.04,.16)*(1-ac(e,.66,.9)):1;let i=t?ac(e,.06,.2)*(1-ac(e,.7,.84)):0;m.userData.open=i},tick(e,t,n){re=Math.max(0,re-e/.09);let r=(m.userData.open??0)*.16+re*.045;m.rotation.z=r,h.rotation.z=-r;let i=ie*(t.ammo>0||t.reloading?1:.12),a=1+Math.sin(n._time*6)*.1;s.emissiveIntensity=1.5*i*a+re*.9,c.emissiveIntensity=1.2*i*a+re*1.4,l.emissiveIntensity=1.1*i+re*.6,b.rotation.z=t.firing?-.28:0,j.visible=t.ads>.35,j.scale.setScalar(Math.max(.01,Math.min(1,(t.ads-.35)/.5))),k.opacity=1-.45*t.ads,ee.set(t.ammo,t.mag,t.reloading?t.reload:null)},setAttachments(e){p.position.x=e.barrel===`long_barrel`?34:e.barrel===`short_barrel`?-34:0,v.visible=e.muzzle===`recoil_damper`,y.visible=e.muzzle===`long_brake`,this.muzzleX=y.visible?744:696,x.visible=e.grip===`steady_grip`,S.visible=e.grip===`quick_grip`,w.visible=e.mag===`quick_mag`,T.visible=e.mag===`drum_mag`},skin:null,mastered:!1,setMastered(e){this.mastered=e,this.paint()},applySkin(e){this.skin=e?.tier===`Common`?null:e,this.paint()},paint(){let e=new B(this.skin?.body??0);t.color.copy(ne.shell),n.color.copy(ne.deep),this.skin&&(t.color.lerp(e,.88),n.color.lerp(e,.88)),i.color.set(this.mastered?kc:8872137),te.color.set(this.mastered?16764778:16777215);let r=this.skin?.emissive??Dc;for(let e of[a,s,c])e.emissive.set(r)}}}var Mc=36,Nc=20,Pc=36,Fc=800,Ic=6e4/Fc,Lc=1.8,Rc=class{static info={damage:Nc,rpm:Fc,mag:Mc};constructor(e,t,n,r){this.camera=e,this.pitchObj=t,this.rootObj=n,this.hitObjects=r,this.ammo=Mc,this.magSize=Mc,this.reloading=!1,this._reloadTimer=0,this._lastFireMs=0,this.adsZoom=.77,this._raycaster=new qe,this._raycaster.layers.enable(1),this._raycaster.far=400,this.view=new sc(e,jc())}get energyColor(){return 16728018}dispose(){this.view.dispose()}tryFire(){let e=performance.now();return e-this._lastFireMs<Ic||this.reloading?null:this.ammo<=0?(this._startReload(),null):(this._lastFireMs=e,this.ammo--,this.view.fire(),this._doRaycast())}startReload(){this._startReload()}get reloadProgress(){return this.reloading?1-this._reloadTimer/Lc:0}_doRaycast(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._raycaster.intersectObjects(this.hitObjects,!1).filter(e=>e.object.visible).filter(e=>!Bs(e.object.userData.dummy));if(e.length===0)return{hit:!1};let{object:t,point:n}=e[0],r=t.userData.dummy??null,i=t.userData.isHead===!0;return r?{hit:!0,isHeadshot:i,point:n,dummy:r,killed:r.takeDamage(i?Pc:Nc,i)}:{hit:!0,isHeadshot:!1,point:n,dummy:null}}_startReload(){this.reloading||this.ammo===this.magSize||(this.reloading=!0,this._reloadTimer=Lc)}update(e){this.reloading&&(this._reloadTimer-=e,this._reloadTimer<=0&&(this.ammo=this.magSize,this.reloading=!1))}},zc=Math.PI/180,Bc=class{constructor(e,t,n,r,i,a){this.camera=e,this.hitObjects=r,this.cfg=i,this.ammo=this.magSize=i.mag,this.reloading=!1,this.adsZoom=i.zoom,this._reloadTimer=0,this._lastFireMs=0,this._triggerHeld=!1,this._pressed=!1,this._raycaster=new qe,this._raycaster.layers.enable(1),this._raycaster.far=i.range??400,this.view=new sc(e,a)}get energyColor(){return this.cfg.color}get reloadProgress(){return this.reloading?1-this._reloadTimer/this.cfg.reload:0}dispose(){this.view.dispose()}setTrigger(e){e&&!this._triggerHeld&&(this._pressed=!0),e||(this._pressed=!1),this._triggerHeld=e}_ready(){return this.reloading||performance.now()-this._lastFireMs<6e4/this.cfg.rpm?!1:this.ammo>0||(this._startReload(),!1)}_spend(){this._lastFireMs=performance.now(),this._pressed=!1,this.ammo--,this.view.fire()}tryFire(){return!this.cfg.auto&&!this._pressed||!this._ready()?null:(this._spend(),this._shoot())}_shoot(){return this.cfg.pellets?this._pellets():this._ray()}startReload(){this._startReload()}_startReload(){this.reloading||this.ammo>=this.magSize||(this.reloading=!0,this._reloadTimer=this.cfg.reload)}update(e){this.reloading&&(this._reloadTimer-=e,!(this._reloadTimer>0)&&(this.ammo=this.magSize,this.reloading=!1))}_first(){return this._raycaster.intersectObjects(this.hitObjects,!1).find(e=>e.object.visible&&!Bs(e.object.userData.dummy))}_ray(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._first();if(!e)return{hit:!1};let t=e.object.userData.dummy??null,n=!!t&&e.object.userData.isHead===!0,r=t?t.takeDamage(n?this.cfg.head:this.cfg.body,n):!1;return{hit:!0,isHeadshot:n,point:e.point,dummy:t,killed:r}}_pellets(){let{pellets:e,cone:t,body:n,head:r}=this.cfg,i=this._raycaster.ray,a=[],o=new Map;this._raycaster.setFromCamera({x:0,y:0},this.camera);let s=i.direction.clone(),c=new N(1,0,0).transformDirection(this.camera.matrixWorld),l=new N(0,1,0).transformDirection(this.camera.matrixWorld);for(let u=0;u<e;u++){let d=Math.tan(t*zc)*Math.sqrt((u+Math.random()*.6)/e),f=u*2.4+Math.random();i.direction.copy(s).addScaledVector(c,Math.cos(f)*d).addScaledVector(l,Math.sin(f)*d).normalize();let p=this._first();if(!p){a.push({hit:!1,point:i.at(this._raycaster.far,new N)});continue}let m=p.object.userData.dummy??null,h=!!m&&p.object.userData.isHead===!0;if(a.push({hit:!0,isHeadshot:h,point:p.point,dummy:m}),!m)continue;let g=o.get(m)??{hit:!0,dummy:m,point:p.point,damage:0,count:0,heads:0};g.damage+=h?r:n,g.count++,g.heads+=+!!h,o.set(m,g)}let u=[...o.values()].map(e=>{let t=e.heads*2>=e.count;return{hit:!0,dummy:e.dummy,point:e.point,isHeadshot:t,killed:e.dummy.takeDamage(e.damage,t)}});return{...u[0]??a.find(e=>e.hit)??{hit:!1},bolts:a,hits:u}}},Vc=e=>({damage:e.body*(e.pellets??1),rpm:e.rpm,mag:e.mag}),Hc=14723646,Uc=e=>`#${new B(e).getHexString()}`;function Wc(e,{body:t=3554893,panel:n=5002857,rough:r=.5}={}){return{accent:e,steel:qs(t,{rough:r}),light:qs(n,{rough:r-.02}),dark:qs(1514275,{rough:.58}),bore:qs(4147028,{rough:.42,metalness:.9}),rubber:qs(1316379,{rough:.9,metalness:.05,env:.5}),trim:qs(7108234,{rough:.4,metalness:.9}),black:qs(329224,{rough:1,metalness:0,env:.1}),glow:Js(e,2.2),coil:Js(e,2.2)}}function Gc(e,t){return{accent:e,alien:!0,steel:qs(3542104,{rough:.62,metalness:.35}),light:qs(6625178,{rough:.62,metalness:.35}),dark:qs(1180959,{rough:.7,metalness:.3,env:.4}),trim:qs(8872137,{rough:.36,metalness:.9}),black:qs(459277,{rough:1,metalness:0,env:.1}),glow:Js(e,1.3),coil:Js(e,1.5),second:Js(t,1.1)}}function Kc(e,t,n,r,{h:i=92,w:a=46,lean:o=24,width:s=32}={}){e.plate([[n,r],[n+a,r],[n+a-4-o*.55,r+i*.55],[n+a-o,r+i],[n-o-4,r+i-6],[n-6,r+i*.35]],s,t.rubber,{bevel:7,round:2})}function qc(e,t,n,r,i=58,a=32){e.pipe([[n,r],[n,r+a-7],[n+9,r+a],[n+i-16,r+a],[n+i-1,r+a-13],[n+i,r]],3.2,t.dark,{caps:!1});let o=e.group(e.root,[n+25,r+2]);return e.pipe([[n+23,r],[n+19,r+12],[n+26,r+23]],3,t.trim,{group:o}),o}function Jc(e,t,n,r,i){e.box(n,r,i,6,22,t.dark);for(let a=0;a<Math.floor(i/11.2);a++)e.box(n+3+a*11.2,r-5,6.5,6,24,t.dark)}function Yc(e,t,n,r){for(let i of[-1,1])e.plate([[n,r],[n+4,r-26],[n+20,r-38],[n+72,r-38],[n+78,r]],4,t.dark,{z:i*19,bevel:1});e.box(n+18,r-41,56,5,42,t.dark),e.box(n,r-4,78,5,42,t.dark);for(let i of[-1,1])e.box(n+71,r-32,4,22,1.5,t.glow,{z:i*16.5});e.bolts([[n+38,r-10]],21.5,t.trim,{r:4})}function Xc(e,t,n,r,i,a,o){e.tube(n,r,i*.2,a*.86,t.dark,{group:o}),e.tube(n+i*.2,r,i*.1,a*.86,t.dark,{r2:a*.6,group:o}),e.tube(n+i*.3,r,i*.4,a*.6,t.dark,{group:o}),e.tube(n+i*.7,r,i*.1,a*.6,t.dark,{r2:a,group:o}),e.tube(n+i*.8,r,i*.2,a,t.dark,{group:o}),e.ring(n+i,r,a*.9,a*.12,t.trim,{group:o}),e.tube(n+i-3,r,4,a*.8,t.glow,{group:o}),e.ring(n+2,r,a*.78,a*.12,t.trim,{group:o}),e.tube(n-1,r,3,a*.7,t.black,{group:o}),e.plate([[n+i*.42,r-a*1.2],[n+i*.56,r-a*1.2],[n+i*.56,r],[n+i*.42,r]],a*.7,t.steel,{group:o}),e.box(n+i*.45,r-5,i*.08,10,a*2.2,t.trim,{group:o}),e.plate([[n+i*.3,r+a*.4],[n+i*.7,r+a*.4],[n+i*.66,r+a+13],[n+i*.34,r+a+13]],16,t.dark,{group:o})}function Zc(e,t,n,r,i,a=14,o=null){let s=o??e.group(n),c=e.group(n),l=e.group(n),u=(n,r,o,s)=>{for(let c=0;c<o;c++)e.box(r+c*s,i-a*.55,6,a*1.2,a*2.25,t.black,{group:n})};return o||(e.plate([[r,i-a],[r+48,i-a],[r+52,i-a+4],[r+52,i+a-4],[r+48,i+a],[r,i+a]],a*2,t.dark,{bevel:4,group:s}),u(s,r+12,3,13),e.tube(r+51,i,2.5,a*.45,t.black,{group:n})),e.tube(r-4,i,60,a+5,t.dark,{group:c}),e.ring(r+4,i,a+4,3,t.trim,{group:c}),e.ring(r+48,i,a+4,3,t.glow,{group:c}),e.plate([[r-4,i-a+1],[r+84,i-a+1],[r+90,i-a+6],[r+90,i+a-6],[r+84,i+a-1],[r-4,i+a-1]],a*1.9,t.dark,{bevel:4,group:l}),u(l,r+8,5,15),e.box(r-4,i-a-2,92,3,8,t.trim,{group:l}),{brake:s,damper:c,longBrake:l}}function Qc(e,t,n,r){let i=e.group(),a=e.group();return t.alien?(e.plate(`M${n-20} ${r} Q${n+14} ${r+2} ${n+18} ${r-4} Q${n+14} ${r+40} ${n-8} ${r+58} Q${n-14} ${r+32} ${n-20} ${r} Z`,16,t.steel,{bevel:5,round:2,group:i}),e.plate(`M${n-32} ${r} Q${n+8} ${r-2} ${n+34} ${r-8} Q${n+20} ${r+18} ${n-10} ${r+22} Q${n-24} ${r+14} ${n-32} ${r} Z`,14,t.light,{bevel:4,round:2,group:a})):(e.plate([[n-14,r],[n+14,r-2],[n+10,r+62],[n+4,r+70],[n-10,r+70],[n-16,r+62]],24,t.rubber,{bevel:6,round:2,group:i}),e.plate([[n-38,r+2],[n+20,r-4],[n+22,r+8],[n-4,r+38],[n-18,r+38]],22,t.rubber,{bevel:5,group:a})),{steady:i,fast:a}}function $c(e,t,n,r,i,a=28,o=42){let s=e.group(n),c=e.group(n);e.box(r-a,i-8,a*2,16,31,t.trim,{group:s}),e.pipe([[r-a*.6,i+4],[r-a*.5,i+24],[r+a*.5,i+24],[r+a*.6,i+4]],4,t.rubber,{group:s}),e.disc(r,i-10,o,46,t.dark,{group:c});for(let n of[-1,1])e.hoop(r,i-10,o*.68,3,t.glow,{z:n*23.5,group:c});return{quick:s,drum:c}}function el(e,t,n,{x:r,y:i,w:a=52,h:o=26,z:s,rear:c,rearW:l=40,mark:u,text:d,mx:f,my:p,mz:m=s,mw:h=64}){e.own(n);let g=Ys(n.tex),_=Ys(e.own(tc(u,d,t.ink??`#c9d5ea`)));for(let n of[-1,1])e.box(r-a/2-4,i-o/2-4,a+8,o+8,3,t.black,{z:n*s}),e.picture(g,a,o,{x:r,y:i,z:n*(s+2.5),side:n}),e.picture(_,h,h*.375,{x:f,y:p,z:n*(m+2),side:n});if(c){let[n,r]=c;e.plate([[n-14,r+19],[n+18,r-15],[n+24,r-11],[n-4,r+21]],l,t.dark,{bevel:2});let i=e.picture(g,l-6,(l-6)*.62,{x:n,y:r});i.rotation.order=`YXZ`,i.rotation.set(-.82,-Math.PI/2,0)}return _}function tl(e,t,n,{x:r,y:i,z:a=-34,mark:o,mx:s,my:c,mz:l,ring:[u,d]}){e.own(n);let f=Ys(n.tex,{additive:!0}),p=e.picture(f,64,32,{x:r,y:i,z:a});p.rotation.order=`YXZ`,p.rotation.set(-.35,-Math.PI/2-.12,0);let m=Ys(e.own(tc(o,``,`#ecd6ff`)));for(let t of[-1,1])e.picture(m,56,21,{x:s+16*t*t,y:c,z:t*l,side:t});let h=e.group(e.root,[u,d]);e.ring(u,d,19,1.1,t.second,{group:h});for(let n of[-19,13])e.box(u-1,d+n,1.5,6,1.5,t.glow,{group:h});for(let n of[-16,16])e.box(u-1,d-.8,1.5,1.5,6,t.glow,{z:n,group:h});return{holo:f,print:m,ring:h}}var nl=(e,t)=>({out:e<0?0:ac(e,.14,.34)*(1-ac(e,.5,.7)),reach:e<0?0:ac(e,.02,.16)*(1-ac(e,t?.92:.76,t?1:.92))}),rl=(e,t,n)=>(r,i,a)=>{let o=i?.94:.8,s=r*e/o,c=s%1,l=r>=0&&s<e,u=l?ac(c,0,.45)*(1-ac(c,.5,.85)):0,d=r<0?0:ac(r,0,.1)*(1-ac(r,o-.04,o+.05));return a.set(t[0]*d,t[1]*d-120*d*(1-u),-14*d),n.visible=l&&c<.5,n.position.copy(a),r<0||i?0:ac(r,.86,.91)*(1-ac(r,.92,.97))};function il(e,t,n){e.finish();let r=n.parts,i={steel:t.steel.color.clone(),light:t.light.color.clone(),trim:t.trim.color.clone(),bore:t.bore?.color.clone()},[a,o,s,c]=n.away??[-60,-250,-50,-.5],l=0,u=0,d=0;return{kit:e,scale:n.scale??.00108,hands:[r.left,r.right],parts:r,display:n.display,fullScope:n.fullScope,hip:new N(...n.hip),ads:new N(0,-(150-n.sight)*(n.scale??.00108),n.adsZ??-.08),muzzle:new N(n.muzzle[0],150-n.muzzle[1],0),muzzleParent:r.barrel??e.root,muzzleX:n.muzzle[0],flashColor:n.flash??t.accent,kick:n.kick??2.6,fire(){u=1,l=Math.min(1,l+(n.heat??.14)),n.fire?.()},reload(e,t){let i=r.left.position;if(n.feed){d=n.feed(e,t,i)??0;return}let l=!t&&!!n.rack,{out:u,reach:f}=nl(e,l);r.mag.position.copy(r.mag.userData.pivot),r.mag.position.x+=a*u,r.mag.position.y+=o*u,r.mag.position.z+=s*u,r.mag.rotation.z=c*u,d=e<0||!l?0:ac(e,.82,.88)*(1-ac(e,.9,.93));let p=e<0||!l?0:ac(e,.72,.82),[m,h]=n.rack??[0,0],g=f*(1-p),_=f*p;i.set(n.reach[0]*g+a*u+m*_-(n.slide??34)*d,n.reach[1]*g+o*u+h*_,s*u-14*_),n.loading?.(e,t)},tick(e,i,a){if(u=Math.max(0,u-e/(n.cycle??.07)),l=Math.max(0,l-e*.9),r.bolt&&(r.bolt.position.x=-(n.slide??34)*Math.max(u,d,n.holdOpen&&!i.reloading&&i.ammo===0?.8:0)),r.trigger&&(r.trigger.rotation.z=i.firing?-.28:0),t.coil.emissiveIntensity=(t.alien?1+l*.9:1.2+l*3)*(i.ammo>0?1:.25),n.holo){let{ring:e,holo:t}=n.holo;e.visible=i.ads>.35,e.scale.setScalar(Math.max(.01,Math.min(1,(i.ads-.35)/.5))),t.opacity=1-.45*i.ads}n.display.set(i.ammo,i.mag,i.reloading?i.reload:null),n.tick?.(e,i,{back:u,pull:d,heat:l,view:a})},setAttachments(e){let[t,i]=n.barrelMove??[44,-38];r.barrel&&(r.barrel.position.x=r.barrel.userData.pivot.x+(e.barrel===`long_barrel`?t:e.barrel===`short_barrel`?i:0)),r.damper.visible=e.muzzle===`recoil_damper`,r.longBrake.visible=e.muzzle===`long_brake`,r.brake&&(r.brake.visible=!r.damper.visible&&!r.longBrake.visible),this.muzzleX=n.muzzle[0]+(r.longBrake.visible?n.longer??36:0),r.steady.visible=e.grip===`steady_grip`,r.fast.visible=e.grip===`quick_grip`,r.quick.visible=e.mag===`quick_mag`,r.drum.visible=e.mag===`drum_mag`},skin:null,mastered:!1,setMastered(e){this.mastered=e,this.paint()},applySkin(e){this.skin=e?.tier===`Common`?null:e,this.paint()},paint(){let e=new B(this.skin?.body??0);t.light.color.copy(i.light),t.steel.color.copy(i.steel),this.skin&&(t.light.color.lerp(e,t.alien?.88:.7),t.steel.color.lerp(e,t.alien?.88:.35)),t.trim.color.copy(i.trim),t.bore?.color.copy(i.bore),this.mastered&&(t.trim.color.set(Hc),t.bore?.color.set(Hc)),n.print.color.set(this.mastered?16764778:16777215);let r=this.skin?.emissive??t.accent;t.glow.emissive.set(r),t.coil.emissive.set(r);for(let e of n.tinted??[])e.emissive.set(r);n.display.color=Uc(r)}}}var al=(e,t)=>new nc(Uc(e.accent),t);function ol(){let e=new Qs,t=Wc(16751150);e.plate([[40,120],[72,92],[330,92],[372,112],[372,188],[330,208],[84,208],[44,184]],62,t.steel,{bevel:8}),e.plate([[70,106],[212,106],[228,122],[362,122],[362,184],[326,200],[90,200],[58,180],[58,120]],67,t.light,{bevel:2});let n=Array.from({length:5},(e,t)=>{let n=254+t*18;return[[n,146],[n+9,146],[n+4,178],[n-5,178]]});for(let r of[-1,1])e.plate([[236,138],[346,138],[346,186],[236,186]],4,t.dark,{z:r*34,bevel:1,holes:n});e.plate([[360,100],[424,96],[438,110],[438,190],[424,206],[360,200]],74,t.dark,{bevel:8,round:2});for(let n of[-1,1])for(let r=0;r<3;r++)e.box(374+r*19,118,9,64,3,t.coil,{z:n*37});for(let n=0;n<3;n++)e.box(374+n*19,96,9,3,44,t.coil);e.bolts([[60,132],[60,172],[350,128],[348,192],[200,98]],33.5,t.trim,{r:4});for(let n of[150,330])e.pipe([[n,96],[n,58]],7,t.trim,{seg:3});e.pipe([[150,58],[330,58]],7,t.trim,{seg:3}),e.plate([[170,46],[310,46],[314,66],[166,66]],26,t.rubber,{bevel:6,round:2}),Yc(e,t,204,47);let r=e.group(),i=e.group(r);e.tube(430,150,250,7,t.dark,{group:i});for(let n=0;n<6;n++){let r=n*Math.PI/3;e.tube(424,150-Math.sin(r)*29,290,8.5,n%2?t.bore:t.trim,{z:Math.cos(r)*29,group:i,seg:14})}for(let n of[470,580,676]){e.tube(n,150,20,43,t.dark,{group:i,seg:12});for(let r=0;r<6;r++){let a=(r+.5)*Math.PI/3;e.ball(n+10,150-Math.sin(a)*42,Math.cos(a)*42,4.5,t.glow,{group:i})}}for(let n=0;n<6;n++){let r=n*Math.PI/3;e.tube(713,150-Math.sin(r)*29,2,5,t.black,{z:Math.cos(r)*29,group:i,seg:12})}let a=Zc(e,t,r,700,150,42,e.group(r));e.plate([[420,198],[566,198],[566,208],[420,212]],22,t.dark,{bevel:3}),e.plate([[508,204],[556,204],[550,280],[516,280]],28,t.rubber,{bevel:7,round:2}),Kc(e,t,96,200,{h:86,w:46,lean:18});let o=qc(e,t,142,204,50,30),s=e.group(e.root,[266,232]),c=[];e.disc(266,232,60,54,t.dark,{group:s});for(let n of[-1,1])e.hoop(266,232,58,4,t.trim,{z:n*26,group:s}),e.disc(266,232,18,4,t.light,{z:n*28,group:s});for(let n=0;n<12;n++){let r=e.group(s,[266,232]);c.push(r);for(let i of[-1,1])e.hoop(266,232,41,4,t.glow,{z:i*27,seg:5,from:Math.PI/2-(n+.85)*Math.PI/6,arc:Math.PI/6*.72,group:r})}let l=e.group(s),u=e.group(s);e.pipe([[240,286],[246,308],[286,308],[292,286]],5,t.rubber,{group:l}),e.disc(266,232,66,34,t.dark,{group:u});for(let n of[-1,1])e.hoop(266,232,64,3,t.glow,{z:n*18,group:u});let d=lc(),f=e.group(),p=e.group();dc(e,d,{x:116,y:204,group:p,trigger:[52,-6]}),pc(e,d,{x:532,y:210,halfW:17,lean:6,group:f});let m=al(t),h=el(e,t,m,{x:132,y:152,w:74,h:36,z:34,rear:[88,78],rearW:48,mark:`fox`,text:`MR-07`,mx:296,my:131,mw:70,mz:33.5});return il(e,t,{parts:{barrel:r,wheel:i,mag:s,left:f,right:p,trigger:o,quick:l,drum:u,...a,...Qc(e,t,470,208)},display:m,print:h,scale:98e-5,hip:[.19,-.175,-.1],sight:26,muzzle:[716,150],barrelMove:[30,-30],longer:72,kick:1.5,heat:.07,reach:[-236,-50],away:[-40,-260,-60,.9],tick(e,t){i.rotation.x+=e*32*(t.spin??0);let n=(t.reloading?Math.max(0,(t.reload-.62)/.38):Math.min(1,t.ammo/t.mag))*12;c.forEach((e,t)=>{e.visible=t<Math.ceil(n-.001)})}})}var sl={mag:120,body:22,head:40,rpm:900,auto:!0,reload:3,zoom:.85,color:16746496},cl=.6,ll=.8,ul=class extends Bc{static info=Vc(sl);constructor(e,t,n,r){super(e,t,n,r,sl,ol())}get spinProgress(){return this._spin??0}get isHeavyFiring(){return this._triggerHeld&&this.spinProgress>=.9}tryFire(){return this.spinProgress<1?null:super.tryFire()}update(e){super.update(e);let t=this._triggerHeld&&!this.reloading;this._spin=Math.min(1,Math.max(0,this.spinProgress+(t?e/cl:-e/ll)))}};function dl(){let e=new Qs,t=Wc(16724040);e.plate([[20,118],[54,110],[190,122],[190,146],[96,152],[84,200],[40,208],[22,196]],30,t.dark,{bevel:5,holes:[[[60,148],[88,146],[78,188],[50,192]]]}),e.plate([[12,116],[28,114],[32,206],[16,208]],34,t.rubber,{bevel:4}),e.plate([[70,98],[168,98],[176,112],[66,110]],28,t.rubber,{bevel:5,round:2}),e.plate([[178,112],[204,102],[420,102],[442,116],[442,162],[420,178],[204,178],[180,164]],40,t.steel,{bevel:6}),e.plate([[200,124],[300,124],[314,138],[436,138],[436,160],[416,172],[210,172],[194,160]],45,t.light,{bevel:2});for(let n of[-1,1])e.plate([[330,108],[412,108],[412,126],[338,126]],3,t.black,{z:n*20,bevel:.5});for(let n of[-1,1])e.box(212,112,80,4,3,t.glow,{z:n*20});e.bolts([[192,118],[430,126],[412,168],[196,162]],22.5,t.trim),Jc(e,t,216,97,200),Xc(e,t,204,52,214,25),e.plate([[436,124],[500,128],[506,140],[500,166],[436,172]],34,t.rubber,{bevel:6,round:2});let n=e.group();for(let r of[126,147])e.tube(420,r,296,5.5,t.bore,{group:n});e.box(430,134.5,270,4,5,t.coil,{group:n});for(let r of[520,580,640]){e.plate([[r,114],[r+20,114],[r+24,120],[r+24,154],[r+20,160],[r,160]],26,t.dark,{bevel:3,group:n});for(let i of[-1,1])e.box(r+8,131,9,11,2.5,t.glow,{z:i*13,group:n})}let r=e.group(n);e.plate([[694,112],[738,118],[744,137],[738,156],[694,162]],34,t.dark,{bevel:4,group:r});for(let n of[-1,1])e.box(712,130,22,14,3,t.glow,{z:n*17,group:r});let i=Zc(e,t,n,690,137,20,r),a=e.group(n,[506,160]);e.box(496,154,22,12,30,t.trim,{group:a});for(let n of[-1,1])e.pipe([[506,162,n*11],[508,262,n*34]],4.5,t.dark,{group:a,seg:4}),e.pipe([[506,162,n*11],[507,214,n*23]],6.5,t.trim,{group:a,seg:4}),e.ball(508,264,n*34,8,t.rubber,{group:a,sy:.6});let o=e.group();e.tube(352,117,34,6,t.trim,{z:21,group:o}),e.pipe([[378,118,22],[386,124,38],[390,134,50]],4,t.trim,{group:o,seg:8}),e.ball(391,137,53,8.5,t.rubber,{group:o}),Kc(e,t,206,172,{h:92,w:44,lean:26});let s=qc(e,t,252,174),c=e.group();e.plate([[320,166],[374,166],[380,226],[326,232]],28,t.dark,{bevel:4,group:c}),e.box(336,214,32,4,30.5,t.glow,{group:c,rot:.1});let l=$c(e,t,c,353,230,28,36),u=lc(),d=e.group(),f=e.group();dc(e,u,{x:224,y:176,group:f,trigger:[52,-6]}),fc(e,u,{x:462,y:174,halfW:19,group:d});let p=al(t),m=el(e,t,p,{x:246,y:148,w:54,h:28,z:22.5,rear:[176,84],rearW:34,mark:`fox`,text:`MR-03`,mx:356,my:154});return il(e,t,{parts:{barrel:n,bolt:o,legs:a,mag:c,left:d,right:f,trigger:s,...i,...l,...Qc(e,t,486,172)},display:p,print:m,fullScope:!0,hip:[.17,-.155,-.05],sight:52,adsZ:.02,muzzle:[746,137],longer:34,kick:5.2,heat:.7,slide:40,cycle:.42,reach:[-108,-52],away:[-40,-240,-50,-.4],rack:[-90,44],tick(e,t){a.rotation.z=1.3*(1-t.ads)}})}var fl={mag:5,body:75,head:100,rpm:92,reload:2.8,zoom:.22,range:500,color:16720452},pl=class extends Bc{static info=Vc(fl);constructor(e,t,n,r){super(e,t,n,r,fl,dl())}};function ml(){let e=new Qs,t=Wc(16751150),n=qs(9058834,{rough:.6,metalness:.15}),r=qs(12950091,{rough:.35,metalness:.95});e.plate([[24,138],[60,126],[214,116],[214,160],[136,176],[60,226],[30,222]],32,t.dark,{bevel:6,round:2}),e.plate([[14,136],[32,134],[38,226],[20,228]],36,t.rubber,{bevel:4});for(let t of[-1,1])for(let i=0;i<5;i++){let a=79+i*25,o=150-i*3;e.pipe([[a,o+4,t*19],[a,o+26,t*19]],8,n,{seg:2,round:12}),e.pipe([[a,o+26,t*19],[a,o+33,t*19]],8.6,r,{seg:2,round:12})}for(let n of[-1,1])e.plate([[66,160],[192,144],[192,152],[66,168]],4,t.rubber,{z:n*25,bevel:1});e.plate([[200,110],[224,94],[408,94],[430,108],[430,168],[410,182],[224,182],[204,166]],42,t.steel,{bevel:6}),e.plate([[218,122],[306,122],[320,152],[426,152],[426,166],[406,177],[228,177],[214,164]],46,t.light,{bevel:2});for(let n of[-1,1])e.plate([[320,110],[402,110],[402,138],[330,138]],4,t.black,{z:n*20.5,bevel:.5}),e.box(336,130,58,4,3,t.glow,{z:n*22});e.bolts([[214,114],[420,122],[412,160],[214,160]],23,t.trim),Jc(e,t,230,88,176),Yc(e,t,262,86);let i=e.group();for(let n of[-1,1])e.box(344,113,46,14,3,t.trim,{z:n*22,group:i});let a=e.group(),o=e.group(a);e.tube(400,120,320,12,t.bore,{group:a}),e.tube(400,152,292,11,t.bore),e.ring(690,152,11,2.5,t.trim),e.plate([[640,112],[652,112],[652,162],[640,162]],14,t.dark,{bevel:2}),e.plate([[684,100],[724,100],[732,112],[732,136],[684,136]],32,t.dark,{bevel:4,group:o});for(let n=0;n<3;n++)e.box(692+n*12,106,6,20,33.5,t.black,{group:o});e.tube(732,118,2,9,t.black,{group:o});let s=Zc(e,t,a,678,120,16,o),c=e.group();e.plate([[472,138],[628,138],[638,148],[632,180],[614,190],[486,190],[470,176]],36,t.rubber,{bevel:7,round:2,group:c});for(let n=0;n<8;n++)e.plate([[490+n*17,142],[496+n*17,142],[496+n*17,187],[490+n*17,187]],39,t.dark,{bevel:1,group:c});for(let n of[-1,1])e.box(494,180,118,4,3,t.glow,{z:n*19,group:c});Kc(e,t,226,176,{h:88,w:46,lean:26});let l=qc(e,t,274,178,60),u=e.group();e.tube(530,158,26,8,n,{z:-24,group:u}),e.tube(522,158,9,8.6,r,{z:-24,group:u}),e.plate([[330,176],[400,176],[392,186],[338,186]],20,t.black,{bevel:2});let d=e.group(),f=e.group();e.plate([[324,178],[406,178],[414,190],[318,190]],30,t.trim,{bevel:2,group:d,holes:[[[340,181],[392,181],[396,187],[336,187]]]}),e.tube(440,152,270,15,t.dark,{group:f}),e.ring(708,152,14,3,t.glow,{group:f});let p=lc(),m=e.group(),h=e.group();dc(e,p,{x:244,y:180,group:h,trigger:[54,-6]}),fc(e,p,{x:546,y:190,halfW:21,group:m});let g=al(t),_=Qc(e,t,600,190),v=el(e,t,g,{x:262,y:148,w:54,h:30,z:23.5,rear:[206,94],rearW:36,mark:`paw`,text:`MR-08`,mx:372,my:165,mw:60}),y=9;return il(e,t,{parts:{barrel:a,bolt:i,pump:c,left:m,right:h,trigger:l,quick:d,drum:f,shell:u,...s,..._},display:g,print:v,hip:[.168,-.152,-.05],sight:65,adsZ:.02,muzzle:[736,120],longer:34,kick:6.4,heat:.6,slide:26,cycle:.3,feed:rl(4,[-176,-14],u),fire(){y=0},tick(e,t,{pull:n}){y+=e;let r=-62*Math.max(ac(y,.12,.24)*(1-ac(y,.3,.46)),n);c.position.x=r,m.position.x+=r,_.steady.position.x=_.fast.position.x=r}})}var hl={mag:6,pellets:8,body:18,head:27,cone:3.1,rpm:103,reload:2.4,zoom:.8,range:80,color:16751150},gl=class extends Bc{static info=Vc(hl);constructor(e,t,n,r){super(e,t,n,r,hl,ml())}};function _l(){let e=new Qs,t=Wc(3536282);for(let n of[-1,1])e.pipe([[222,132,n*11],[120,132,n*11],[106,142,n*11],[103,160,n*11],[103,214,n*11]],4.5,t.dark,{seg:26});e.plate([[92,138],[112,138],[114,222],[94,224]],34,t.rubber,{bevel:4}),e.disc(214,134,11,34,t.trim),e.plate([[206,116],[232,98],[470,98],[528,120],[536,148],[524,178],[470,190],[240,190],[210,172]],40,t.steel,{bevel:6}),e.plate([[222,122],[398,122],[398,172],[240,172],[222,160]],45,t.light,{bevel:2});for(let n of[-1,1])e.box(330,107,46,4,3,t.glow,{z:n*20.5});let n=Array.from({length:4},(e,t)=>{let n=432+t*20;return[[n,124],[n+10,124],[n+6,164],[n-4,164]]});for(let r of[-1,1])e.plate([[410,106],[470,106],[512,124],[518,148],[508,170],[470,182],[410,182]],6,t.light,{z:r*24,bevel:1.5,holes:n});e.plate([[418,116],[500,120],[508,148],[500,172],[418,172]],45,t.coil,{bevel:0}),e.bolts([[222,110],[386,110],[386,181],[500,124]],21,t.trim),Jc(e,t,244,92,210),Yc(e,t,262,90);let r=e.group(),i=e.group(r);e.tube(510,147,86,8.5,t.bore,{group:r});let a=(t,n,r,a,o)=>{let s=new tt;for(let e=0;e<16;e++){let r=e*Math.PI/8,i=e%2?n:t;s[e?`lineTo`:`moveTo`](Math.cos(r)*i,Math.sin(r)*i)}let l=new c(s,{depth:r,bevelEnabled:!0,bevelSize:2,bevelThickness:2,bevelOffset:-2,bevelSegments:1});l.rotateY(Math.PI/2),l.translate(a,3,0),e.add(l,o,i)};a(42,24,8,584,t.light),a(30,17,16,580,t.dark),e.ring(598,147,13,2.6,t.glow,{group:i}),e.ball(597,147,0,8,t.coil,{group:i}),e.ring(579,147,12,2,t.glow,{group:i});let o=Zc(e,t,r,548,147,14,i);Kc(e,t,288,186,{h:84,w:50,lean:14});let s=qc(e,t,340,186,60);e.plate([[410,186],[500,182],[486,216],[474,228],[446,228],[424,210]],30,t.rubber,{bevel:6,round:2});let l=e.group();e.plate([[294,196],[326,196],[316,266],[280,266]],20,t.dark,{bevel:2,group:l}),e.plate([[280,262],[330,262],[326,292],[270,290]],35,t.dark,{bevel:4,group:l}),e.box(286,275,30,4,37,t.glow,{group:l});let u=$c(e,t,l,300,294,26,32),d=lc(),f=e.group(),p=e.group();dc(e,d,{x:308,y:188,group:p,trigger:[56,-4]}),fc(e,d,{x:452,y:198,halfW:22,group:f});let m=al(t),h=el(e,t,m,{x:282,y:147,w:56,h:28,z:22.5,rear:[218,104],rearW:34,mark:`paw`,text:`MR-04`,mx:356,my:146});return il(e,t,{parts:{barrel:r,mag:l,left:f,right:p,trigger:s,...o,...u,...Qc(e,t,520,176)},display:m,print:h,hip:[.165,-.15,-.12],sight:69,adsZ:.02,muzzle:[606,147],barrelMove:[34,-22],longer:30,kick:1.9,heat:.1,reach:[-146,-92],away:[-30,-240,-40,-.25]})}var vl={mag:40,body:18,head:26,rpm:900,auto:!0,reload:1.5,zoom:.83,range:300,color:4063136},yl=class extends Bc{static info=Vc(vl);constructor(e,t,n,r){super(e,t,n,r,vl,_l())}};function bl(){let e=new Qs,t=Wc(2073343);e.plate([[30,112],[64,98],[300,98],[326,122],[326,188],[214,188],[204,178],[104,178],[92,208],[36,214]],40,t.steel,{bevel:6}),e.plate([[24,110],[40,108],[44,216],[28,218]],42,t.rubber,{bevel:4}),e.plate([[76,120],[284,120],[298,134],[298,176],[214,176],[206,150],[120,150],[112,168],[60,172],[60,134]],45,t.light,{bevel:2}),e.plate([[300,92],[470,92],[500,110],[500,160],[470,184],[312,184],[300,170]],46,t.steel,{bevel:6}),e.plate([[330,112],[450,112],[470,130],[470,168],[456,178],[322,178],[312,166],[312,124]],51,t.light,{bevel:2});for(let n of[-1,1])e.box(130,130,60,4,3,t.glow,{z:n*23});e.bolts([[68,112],[312,106],[486,116],[462,172]],24,t.trim),Jc(e,t,236,87,220);let n=Array.from({length:4},(e,t)=>{let n=514+t*20;return[[n,120],[n+11,120],[n+7,148],[n-4,148]]});for(let r of[-1,1])e.plate([[486,106],[592,112],[604,122],[604,148],[592,158],[486,162]],7,t.dark,{z:r*18,bevel:2,holes:n});e.plate([[486,106],[592,112],[604,122],[600,126],[588,118],[486,113]],32,t.dark,{bevel:2}),e.plate([[486,155],[588,152],[600,144],[604,148],[592,158],[486,162]],32,t.dark,{bevel:2});for(let n=0;n<8;n++)e.ring(506+n*12,134,10.5,3,t.coil);let r=e.group();e.tube(500,135,170,9,t.bore,{group:r});let i=Zc(e,t,r,666,135,18),a=e.group();for(let n of[-1,1])e.box(356,99,70,8,3,t.black,{z:n*23});e.box(392,99,12,8,64,t.trim,{group:a});let o=e.group(),s=e.group();Xc(e,t,250,52,190,20,o),e.ring(249,52,19.5,2.4,t.dark,{group:s,seg:44});let c=e.group(s);e.ball(252,52,0,.7,t.glow,{group:c});for(let[n,r,i,a]of[[60,0,6,.5],[51.7,9,.5,6],[51.7,-9,.5,6]])e.box(252,n,.5,i,a,t.glow,{z:r,group:c});Kc(e,t,312,180,{h:88,w:44,lean:16});let l=qc(e,t,358,180,60),u=e.group();e.plate([[120,170],[186,170],[196,262],[132,270]],28,t.dark,{bevel:4,group:u});for(let n=0;n<2;n++)e.plate([[124,206+n*22],[192,198+n*22],[192.5,202+n*22],[125,210+n*22]],30.5,t.black,{bevel:0,group:u});e.box(143,250,34,5,30.5,t.glow,{group:u,rot:.1});let d=$c(e,t,u,164,268,32),f=lc(),p=e.group(),m=e.group();dc(e,f,{x:330,y:184,group:m,trigger:[53,-6]}),fc(e,f,{x:540,y:160,halfW:20,group:p});let h=al(t),g=el(e,t,h,{x:253,y:147,w:58,h:30,z:23,rear:[196,100],mark:`paw`,text:`MR-02`,mx:400,my:148,mz:25.5});return il(e,t,{parts:{barrel:r,bolt:a,mag:u,left:p,right:m,trigger:l,...i,...d,...Qc(e,t,590,160)},display:h,print:g,hip:[.18,-.168,-.08],sight:52,adsZ:.13,muzzle:[722,135],kick:3.6,heat:.22,reach:[-376,-104],away:[-40,-240,-60,-.4],rack:[-140,50],holdOpen:!0,tick(e,t){o.visible=t.ads<.55,c.visible=!o.visible}})}var xl={mag:25,body:30,head:60,rpm:400,auto:!0,reload:2.2,zoom:.62,color:2792959},Sl=class extends Bc{static info=Vc(xl);constructor(e,t,n,r){super(e,t,n,r,xl,bl())}},Cl=4857734,wl=Math.PI/3;function Tl(){let e=new Qs,t=Gc(16738844,2287359),n=e.shell([[34,176,182,3],[60,122,214,24],[110,96,220,34],[160,86,206,36],[196,92,196,30]],t.steel),r=e.shell([[146,118,188,22],[190,84,210,42],[270,68,224,52],[372,66,227,54],[460,80,218,50],[530,98,204,42]],t.light);e.inlay([[70,186],[86,140],[120,112],[160,102]],n,2.4,t.glow),e.inlay([[186,108],[260,88],[366,84],[440,88],[500,104]],r,2.4,t.second),e.inlay([[430,76],[416,112],[412,150],[418,190],[432,222]],r,1.8,t.dark),e.plate([[240,72],[276,56],[430,56],[452,68],[430,74],[280,72]],18,t.dark,{bevel:4});for(let n=0;n<5;n++)e.box(288+n*27,52,14,6,11,t.trim);let i=e.group(),a=e.shell([[480,90,210,44],[560,84,216,52],[640,84,216,54],[700,93,207,50]],t.steel,{group:i});for(let n of[100,200])e.inlay([[544,n],[610,n+(n<150?-4:4)],[682,n]],a,2.4,t.glow,{group:i});e.ring(701,150,52,5,t.trim,{group:i,seg:40}),e.tube(697,150,6,49,t.dark,{group:i,seg:36});for(let[n,r]of[[40,702],[28,704]])e.ring(r,150,n,3.4,t.coil,{group:i,seg:36});e.ball(700,150,0,20,t.coil,{group:i,sx:.35});let o=e.group(i),s=e.group(i),c=e.group(i);e.ring(664,150,60,7,t.trim,{group:s,seg:36}),e.ring(680,150,57,3,t.second,{group:s,seg:36});for(let n=0;n<3;n++)e.ring(716+n*15,150,50-n*4,3.4,t.trim,{group:c,seg:36});for(let n of[-1,1])e.hoop(338,148,62,4.5,t.trim,{z:n*51,seg:40}),e.disc(338,148,61,6,t.dark,{z:n*50,seg:40});let l=e.group(e.root,[338,148]),u=[];for(let n=0;n<6;n++){let r=n*wl+.3,i=338+Math.cos(r)*38,a=148-Math.sin(r)*38,o=Js(16738844,1.5);u.push(o);for(let n of[-1,1])e.ball(i,a,n*53,11,o,{group:l}),e.hoop(i,a,13,1.8,t.trim,{z:n*54,seg:18,group:l})}for(let n of[-1,1])e.ball(338,148,n*53,14,t.light,{group:l,sz:.5});e.plate(`M244 204 Q252 254 212 292 Q190 294 180 280 Q206 244 200 196 Z`,34,t.steel,{bevel:8,round:3}),e.pipe([[300,216],[294,238],[266,246],[244,236]],3.2,t.trim,{caps:!1});let d=e.group(e.root,[272,218]);e.pipe([[270,216],[265,226],[272,236]],2.8,t.second,{group:d});let f=e.group(),p=e.group();for(let n of[-1,1])e.pipe([[300,196,n*54],[338,214,n*56],[376,196,n*54]],4,t.trim,{group:f}),e.hoop(338,148,69,5,t.second,{z:n*49,seg:40,group:p});let m=e.group();e.ball(470,205,-32,13,t.coil,{group:m});let h=lc(),g=e.group(),_=e.group();dc(e,h,{x:222,y:208,group:_,trigger:[50,0]}),fc(e,h,{x:486,y:226,halfW:34,group:g});let v=al(t,{holo:!0}),y=tl(e,t,v,{x:190,y:56,z:-44,mark:`fox`,mx:462,my:150,mz:r(466,150)+3,ring:[330,26]}),b=0,x=0;return il(e,t,{parts:{barrel:i,chamber:l,left:g,right:_,trigger:d,quick:f,drum:p,shell:m,brake:o,damper:s,longBrake:c,...Qc(e,t,560,214)},display:v,holo:y,print:y.print,tinted:u,scale:98e-5,hip:[.185,-.17,-.06],sight:26,muzzle:[712,150],barrelMove:[28,-28],longer:40,kick:6,heat:.9,feed:rl(4,[-110,30],m),fire(){b+=wl},tick(e,n){n.reloading&&(b=Math.max(b,x+(n.reload>.1&&n.reload<.88?e*2.2:0))),x+=(b-x)*(1-Math.exp(-14*e)),l.rotation.z=-x;let r=n.reloading?Math.floor(n.reload*1.15*n.mag):n.ammo,i=Math.round(b/wl);u.forEach((e,n)=>{let a=((n-i-1)%6+6)%6<r;e.emissiveIntensity=a?1.6:.5,a?e.emissive.copy(t.coil.emissive):e.emissive.set(Cl)})}})}var El={mag:4,body:140,rpm:67,reload:3.2,zoom:.82,color:16742958},Dl=class extends Bc{static info=Vc(El);constructor(e,t,n,r){super(e,t,n,r,El,Tl())}_shoot(){return{launch:{speed:34,lift:2.4,gravity:18,size:.13,radius:4.5,damage:El.body,min:30}}}};function Ol(){let e=new Qs,t=Wc(3536282);e.plate([[290,160],[370,160],[352,226],[338,272],[260,270],[268,220]],34,t.rubber,{bevel:9,round:3});for(let n=0;n<6;n++)e.plate([[278,196+n*11],[350,190+n*11],[349,193+n*11],[277,199+n*11]],36,t.black,{bevel:0});e.plate([[272,146],[556,146],[556,168],[540,182],[452,182],[436,168],[272,168]],36,t.dark,{bevel:4});for(let n of[-1,1])e.box(470,162,50,6,3,t.glow,{z:n*17.5});let n=e.group();e.plate([[250,104],[272,92],[540,92],[562,106],[562,150],[262,150],[262,126]],40,t.steel,{bevel:5,group:n});for(let r=0;r<6;r++)e.plate([[282+r*9,106],[286+r*9,106],[283+r*9,140],[279+r*9,140]],41.5,t.black,{bevel:0,group:n});e.plate([[300,89],[520,89],[526,95],[294,95]],24,t.rubber,{bevel:2,group:n});let r=Array.from({length:4},(e,t)=>{let n=470+t*19;return[[n,110],[n+10,110],[n+6,132],[n-4,132]]});for(let i of[-1,1])e.plate([[450,100],[540,100],[550,110],[550,140],[450,140]],4,t.light,{z:i*20.5,bevel:1,holes:r,group:n});e.box(458,106,86,30,40.5,t.coil,{group:n}),e.plate([[346,97],[442,97],[442,145],[346,145]],43,t.dark,{bevel:2,group:n});for(let r of[-1,1])e.plate([[276,80],[294,80],[298,94],[272,94]],8,t.dark,{z:r*11,bevel:2,group:n});for(let r of[-1,1])e.ball(273,85,r*11,2,t.glow,{group:n});e.plate([[528,80],[542,80],[546,94],[526,94]],7,t.dark,{bevel:2,group:n}),e.ball(526,85,0,2.4,t.glow,{group:n}),e.bolts([[454,144],[336,100]],20.5,t.trim,{group:n});let i=e.group();e.tube(520,122,58,8.5,t.bore,{group:i}),e.ring(576,122,8.5,2,t.trim,{group:i}),e.tube(577,122,2,5,t.black,{group:i});let a=Zc(e,t,i,566,122,14,e.group(i)),o=qc(e,t,368,164,66,40),s=e.group();e.plate([[300,180],[344,180],[326,274],[278,274]],22,t.trim,{bevel:2,group:s}),e.plate([[254,268],[340,272],[336,290],[250,286]],37,t.dark,{bevel:4,group:s}),e.box(268,277,52,4,39,t.glow,{group:s,rot:-.04});let c=$c(e,t,s,294,292,30,30),l=lc(),u=e.group(),d=e.group();dc(e,l,{x:328,y:166,group:d,trigger:[60,-2],lean:22}),pc(e,l,{x:338,y:184,halfW:32,lean:22,group:u});let f=al(t),p=el(e,t,f,{x:394,y:121,w:62,h:31,z:22,mark:`fox`,text:`MR-05`,mx:496,my:157,mz:17,mw:1});for(let t of e.root.children.filter(e=>e.isMesh&&e.material.map===f.tex))n.add(t);return il(e,t,{parts:{barrel:i,bolt:n,mag:s,left:u,right:d,trigger:o,...a,...c,...Qc(e,t,500,184)},display:f,print:p,scale:98e-5,hip:[.15,-.155,-.17],sight:82,adsZ:-.2,muzzle:[582,122],barrelMove:[22,-10],longer:72,kick:3.4,heat:.3,slide:44,holdOpen:!0,reach:[-30,-110],away:[-50,-240,-40,-.2],rack:[-40,90]})}var kl={mag:8,body:45,head:90,rpm:270,reload:1.6,zoom:.8,range:350,color:4063136},Al=class extends Bc{static info=Vc(kl);constructor(e,t,n,r){super(e,t,n,r,kl,Ol())}},jl=[0,0,0,.25,0,-.35,1,-.6,.15,0,.3,.1,0,0,0,0],Ml=class extends nc{set(e,t,n,r=0){let i=Math.floor(r*12),a=`${i}/${e}/${n===null}/${this.color}`;if(a===this._last)return;this._last=a;let o=this.c.getContext(`2d`),s=e<=t*.25?`#ff4b3a`:this.color;o.globalAlpha=1,o.fillStyle=`#02090e`,o.fillRect(0,0,256,128),o.globalAlpha=.14,o.fillStyle=s,o.fillRect(0,0,256,128),o.globalAlpha=1,o.strokeStyle=s,o.lineWidth=6,o.lineJoin=`round`,o.shadowColor=s,o.shadowBlur=12,o.beginPath();for(let e=0;e<=32;e++)o.lineTo(8+e*4.6,62-(n===null?jl[(e+i)%16]:0)*38);o.stroke(),o.font=`700 60px Menlo, Consolas, monospace`,o.textAlign=`center`,o.textBaseline=`middle`,o.fillStyle=s,o.fillText(n===null?String(e).padStart(2,`0`):`··`,208,64),o.shadowBlur=0,o.fillRect(8,112,240*(n??Math.min(1,e/t)),7),this.tex.needsUpdate=!0}};function Nl(){let e=new Qs,t=Wc(3536282,{body:7832207,panel:10266548,rough:.72}),n=t.trim;t.ink=`#27303f`,e.plate([[56,130],[90,120],[210,122],[210,148],[132,154],[112,202],[66,208]],30,t.dark,{bevel:5}),e.plate([[46,126],[62,124],[68,210],[50,212]],34,t.rubber,{bevel:4});for(let n of[-1,1])e.box(120,134,60,4,3,t.glow,{z:n*15});e.plate([[200,114],[226,100],[452,100],[478,116],[478,166],[456,184],[232,184],[204,168]],40,t.steel,{bevel:7,round:2}),e.plate([[222,126],[350,126],[362,138],[468,138],[468,162],[450,176],[236,176],[222,164]],45,t.light,{bevel:2}),e.plate([[236,108],[440,108],[456,118],[456,126],[368,126],[356,115],[236,115]],43.5,t.dark,{bevel:1}),e.bolts([[214,120],[464,122],[444,168],[214,162]],22,n),Jc(e,t,232,94,216),Yc(e,t,290,92);let r=e=>{let t=484+e*32;return`M${t+9} 118 H${t+13} Q${t+22} 118 ${t+22} 127 V153 Q${t+22} 162 ${t+13} 162 H${t+9} Q${t} 162 ${t} 153 V127 Q${t} 118 ${t+9} 118 Z`};for(let t of[-1,1])e.plate([[466,108],[580,112],[596,126],[592,154],[572,168],[466,172]],6,n,{z:t*20,bevel:1.5,holes:[0,1,2].map(r)});e.plate([[466,108],[580,112],[594,125],[590,154],[572,168],[466,172]],30,t.black,{bevel:1}),e.plate([[470,104],[578,108],[584,114],[470,111]],38,t.dark,{bevel:1});let i=[0,1,2].map(n=>{let r=e.group(e.root,[495+n*32,158]);return e.pipe([[495+n*32,155],[495+n*32,125]],6.5,t.coil,{group:r,seg:4,squash:2.9}),r}),a=e.group(),o=e.group(a);e.tube(560,141,106,7,t.bore,{group:a}),e.plate([[656,124],[700,128],[706,141],[700,154],[656,158]],28,t.dark,{bevel:4,group:o});for(let n of[-1,1])e.box(676,137,22,7,3,t.glow,{z:n*14,group:o});let s=Zc(e,t,a,652,141,14,o);Kc(e,t,250,180,{h:88,w:46,lean:24});let c=qc(e,t,298,180),l=e.group();e.plate([[362,172],[410,172],[416,248],[370,254]],26,t.dark,{bevel:4,group:l});for(let n of[-1,1])e.plate([[378,196],[398,194],[402,236],[383,239]],2,t.glow,{z:n*13,bevel:0,group:l});let u=$c(e,t,l,394,252,26),d=lc(),f=e.group(),p=e.group();dc(e,d,{x:268,y:184,group:p,trigger:[54,-6]}),fc(e,d,{x:520,y:172,halfW:21,group:f});let m=new Ml(`#35f59a`),h=el(e,t,m,{x:282,y:149,w:84,h:38,z:22.5,rear:[204,94],mark:`paw`,text:`MR-06`,mx:400,my:155}),g=0;return il(e,t,{parts:{barrel:a,mag:l,left:f,right:p,trigger:c,...s,...u,...Qc(e,t,574,168)},display:{set(e,t,n){m.set(e,t,n,g)},set color(e){m.color=e}},print:h,hip:[.165,-.155,-.07],sight:71,adsZ:.03,muzzle:[708,141],longer:34,kick:2.3,heat:.2,reach:[-128,-66],tick(e,t){g+=e;let n=t.reloading?Math.max(0,(t.reload-.6)/.4):Math.min(1,t.ammo/t.mag);i.forEach((e,t)=>{e.scale.y=Math.min(1,Math.max(.02,n*3-(2-t)))})}})}var Pl={mag:30,body:27,head:42,rpm:900,auto:!0,reload:1.9,zoom:.76,color:4063136},Fl=3,Il=215,Ll=class extends Bc{static info={...Vc(Pl),rpm:6e4*Fl/(12e4/Pl.rpm+Il)};constructor(e,t,n,r){super(e,t,n,r,Pl,Nl())}get wantsFire(){return this._left>0&&!this.reloading}cancel(){this._left=0}_ready(){return!this._left&&performance.now()-(this._burstEnd??0)<Il?!1:super._ready()}_spend(){super._spend(),this._left=(this._left||Fl)-1,this.ammo<=0&&(this._left=0),this._left||(this._burstEnd=performance.now())}_startReload(){this._left=0,super._startReload()}};function Rl(){let e=new Qs,t=Gc(10354474,2287359),n=e.shell([[84,150,178,8],[104,112,200,28],[160,92,212,38],[226,84,216,42],[320,92,212,40],[404,118,190,28]],t.light);e.shell([[42,148,156,3],[60,124,184,20],[92,112,202,31],[116,112,204,33]],t.steel),e.inlay([[118,164],[136,126],[172,108],[220,100]],n,2.4,t.second),e.inlay([[396,124],[336,130],[300,152],[336,178],[396,186]],n,2,t.dark),e.plate([[190,90],[226,72],[350,76],[372,92],[346,92],[230,86]],16,t.dark,{bevel:4});for(let n=0;n<4;n++)e.box(240+n*26,69+n,13,6,10,t.trim);let r=`M160 130 H272 Q286 130 286 144 V156 Q286 170 272 170 H160 Q146 170 146 156 V144 Q146 130 160 130 Z`,i=e.group(),a=e.group(i,[152,150]);for(let n of[-1,1]){e.plate(r,7,t.trim,{z:n*44,bevel:2,holes:[`M161 136 H271 Q280 136 280 145 V155 Q280 164 271 164 H161 Q152 164 152 155 V145 Q152 136 161 136 Z`],round:2}),e.plate(r,4,t.black,{z:n*41,bevel:0});for(let r of[180,208,236])e.box(r-2.5,131,5,38,4,t.dark,{z:n*50});e.pipe([[164,150,n*42],[268,150,n*42]],12,t.coil,{group:a,seg:4,round:14,squash:.55})}e.plate([[166,206],[264,206],[256,222],[176,222]],30,t.dark,{bevel:5,round:2,group:i}),e.box(186,213,58,4,31.5,t.glow,{group:i});let o=e.group(i),s=e.group(i);e.pipe([[192,220],[198,238],[234,238],[240,220]],3.6,t.trim,{group:o});for(let n of[-1,1])e.pipe([[176,220,n*22],[256,220,n*22]],11,t.glow,{group:s,seg:4});let c=e.group(),l=e.group(c,[384,110]),u=e.group(c,[384,194]),d=e.shell([[366,118,146,10],[392,68,132,30],[430,66,112,34],[500,78,108,28],[560,104,124,16],[610,145,149,2]],t.light,{group:l}),f=e.shell([[366,158,186,10],[392,172,236,30],[430,192,238,34],[500,196,226,28],[560,180,200,16],[610,155,159,2]],t.steel,{group:u});e.inlay([[410,80],[470,84],[530,98],[580,126]],d,2.4,t.glow,{group:l}),e.inlay([[410,224],[470,220],[530,206],[580,178]],f,2.4,t.second,{group:u});let p=[0,1,2].map(n=>{let r=e.group(c,[438+n*40,152]);return e.ring(438+n*40,152,33-n*7,3,t.coil,{group:r,seg:32}),r}),m=Js(10354474,1.6),h=e.group(c);e.tube(400,152,212,3.4,m,{group:h}),e.ball(402,152,0,13,m,{group:c}),e.tube(380,152,24,12,t.dark,{group:c});let g=e.group(c),_=e.group(c),v=e.group(c);e.ring(570,152,36,5,t.trim,{group:_,seg:32}),e.ring(582,152,33,2.4,t.second,{group:_,seg:32});for(let n=0;n<3;n++)e.ring(622+n*15,152,12-n*1.6,2.6,t.trim,{group:v});e.plate(`M236 196 Q246 250 206 290 Q186 292 176 278 Q200 240 194 190 Z`,32,t.steel,{bevel:8,round:3}),e.pipe([[292,206],[286,228],[260,236],[238,228]],3,t.trim,{caps:!1});let y=e.group(e.root,[264,210]);e.pipe([[262,208],[257,218],[264,228]],2.8,t.second,{group:y});let b=lc(),x=e.group(),S=e.group();dc(e,b,{x:216,y:200,group:S,trigger:[48,0]}),fc(e,b,{x:356,y:212,halfW:28,group:x});let C=al(t,{holo:!0}),w=tl(e,t,C,{x:160,y:66,z:-36,mark:`paw`,mx:206,my:190,mz:n(210,190)+3,ring:[300,40]}),T=0;return il(e,t,{parts:{barrel:c,mag:i,left:x,right:S,trigger:y,quick:o,drum:s,brake:g,damper:_,longBrake:v,...Qc(e,t,470,236)},display:C,holo:w,print:w.print,tinted:[m],scale:.00104,hip:[.175,-.152,-.07],sight:40,muzzle:[612,152],barrelMove:[26,-24],longer:44,kick:.35,heat:.06,reach:[-140,-8],away:[-30,-230,-60,-.5],tick(e,t,{heat:n}){T+=((t.firing&&t.ammo>0&&!t.reloading?1:0)-T)*(1-Math.exp(-16*e)),p.forEach((t,n)=>{t.rotation.x+=e*(1+T*14)*(n%2?-1:1),t.scale.setScalar(1+T*.12*Math.sin(performance.now()/40+n*2))}),h.visible=T>.05,h.scale.set(1,T,T),m.emissiveIntensity=1+T*1.4,l.rotation.z=T*.05+n*.02,u.rotation.z=-l.rotation.z,a.scale.x=Math.max(.02,t.reloading?t.reload<.5?t.ammo/t.mag:1:Math.min(1,t.ammo/t.mag))}})}var zl={mag:100,body:13,head:19,rpm:900,auto:!0,reload:2.1,zoom:.8,range:45,color:11992892},Bl=class extends Bc{static info=Vc(zl);constructor(e,t,n,r){super(e,t,n,r,zl,Rl())}_shoot(){return{...this._ray(),beam:!0}}};function Vl(){let e=new Qs,t=Gc(2287359,16723919),n=e.shell([[28,152,168,4],[60,104,206,30],[160,74,224,48],[260,69,230,52],[360,82,216,46],[442,112,188,30],[468,138,162,10]],t.light);e.shell([[104,74,80,3],[150,52,100,20],[220,46,92,24],[300,68,76,4]],t.steel),e.inlay([[54,160],[66,122],[104,100],[150,94]],n,2.4,t.second);for(let n=0;n<4;n++)e.box(172+n*22,43+Math.abs(n-1.5),12,6,10,t.trim);let r=[0,1,2,3].map(r=>{let i=Js(2287359,1.5),a=216+r*46,o=[[a,114],[a+9,132],[a+11,150],[a+9,168],[a,186]];return e.inlay(o,n,7.5,t.dark,{lift:-2}),e.inlay(o,n,3.6,i,{lift:4.5}),i}),i=e.group(),a=e.group(i,[410,112]),o=e.group(i,[410,188]),s=e.shell([[394,108,140,16],[440,70,140,28],[500,54,106,28],[580,50,84,25],[660,58,88,20],[716,72,102,12],[738,88,112,3]],t.light,{group:a}),c=e.shell([[394,160,192,16],[440,160,230,28],[500,194,246,28],[580,216,250,25],[660,212,242,20],[716,198,228,12],[738,188,212,3]],t.steel,{group:o});e.inlay([[424,96],[490,76],[580,66],[700,84]],s,2.6,t.second,{group:a}),e.inlay([[424,204],[490,224],[580,234],[700,216]],c,2.6,t.second,{group:o});let l=Js(2287359,1.7),u=e.group(i,[580,150]),d=e.group(i,[580,150]),f=e.group(i,[580,150]);e.ball(580,150,0,30,l,{group:u});for(let n=0;n<6;n++)e.hoop(580,150,46,2.2,t.second,{from:n*Math.PI/3,arc:.74,seg:10,group:d});e.ring(580,150,42,1.5,t.trim,{group:f,seg:40}),e.ball(470,150,0,13,t.coil,{group:i,sx:.6});let p=e.group(i),m=e.group(i),h=e.group(i);e.ring(668,150,66,5,t.trim,{group:m,seg:40}),e.ring(680,150,63,2.4,t.glow,{group:m,seg:40});for(let n of[100,200])for(let r=0;r<3;r++)e.ring(734+r*13,n,11-r*2.4,2.8,t.trim,{group:h});e.plate(`M212 206 Q224 256 184 294 Q160 296 152 280 Q176 246 168 200 Z`,34,t.steel,{bevel:8,round:3}),e.pipe([[270,222],[264,242],[238,250],[214,242]],3.2,t.trim,{caps:!1});let g=e.group(e.root,[242,226]);e.pipe([[240,222],[235,232],[242,242]],2.8,t.glow,{group:g});let _=e.group();e.shell([[286,214,222,5],[304,210,248,18],[340,208,252,20],[368,206,242,15],[382,206,224,4]],t.dark,{group:_});for(let n of[-1,1])e.pipe([[304,236,n*18],[336,242,n*20],[366,234,n*15]],2.8,t.coil,{group:_});let v=e.group(_),y=e.group(_);e.pipe([[316,248],[322,266],[350,266],[356,248]],3.6,t.trim,{group:v});for(let n of[-1,1])e.ball(334,234,n*25,17,t.coil,{group:y});let b=lc(),x=e.group(),S=e.group();dc(e,b,{x:192,y:210,group:S,trigger:[50,0]}),fc(e,b,{x:430,y:220,halfW:30,group:x});let C=al(t,{holo:!0}),w=tl(e,t,C,{x:120,y:42,z:-44,mark:`paw`,mx:126,my:152,mz:n(128,152)+3,ring:[300,22]}),T=.7,E=0;return il(e,t,{parts:{barrel:i,upper:a,lower:o,core:u,mag:_,left:x,right:S,trigger:g,quick:v,drum:y,brake:p,damper:m,longBrake:h,...Qc(e,t,520,240)},display:C,holo:w,print:w.print,tinted:[l,...r],scale:98e-5,hip:[.185,-.168,-.07],sight:22,muzzle:[600,150],barrelMove:[26,-26],longer:40,kick:5.4,heat:.8,reach:[-94,-28],away:[-40,-240,-60,-.5],fire(){T=.05},tick(e,t){E+=e;let n=t.charge??0,i=t.ammo>0&&!(t.reloading&&t.reload<.75);T+=((i?.62+n*.75:.12)-T)*(1-Math.exp(-(n?12:5)*e));let s=n*n*1.6;u.scale.setScalar(T*(1+Math.sin(E*5)*.03)),u.position.y=u.userData.pivot.y+Math.sin(E*2.2)*2+(Math.random()-.5)*s,d.position.y=f.position.y=u.position.y,d.rotation.z+=e*(.8+n*12),f.rotation.set(0,Math.sin(E)*.5,E*(.6+n*6)),d.scale.setScalar(i?.9+T*.2:.4),l.emissiveIntensity=1.3+n*1.6,a.rotation.z=n*.06,o.rotation.z=-a.rotation.z;let c=t.reloading?Math.floor(t.reload*4.4):Math.ceil(t.ammo/t.mag*4);r.forEach((e,t)=>{e.emissiveIntensity=t<c?1.5+(t===c-1?n:0):.12})}})}var Hl={mag:4,body:150,rpm:100,reload:2.8,zoom:.82,color:5108735},Ul=.95,Wl=.18,Gl=class extends Bc{static info={...Vc(Hl),rpm:60/Ul};constructor(e,t,n,r){super(e,t,n,r,Hl,Vl())}get charge(){return this._charge??0}get wantsFire(){return!this._triggerHeld&&this.charge>=Wl&&!this.reloading}setTrigger(e){super.setTrigger(e),e&&this.ammo<=0&&this._startReload()}cancel(){this._charge=0}tryFire(){if(!this.wantsFire||!this._ready())return null;let e=this.charge;return this._charge=0,this._spend(),{launch:{speed:30+25*e,lift:0,gravity:0,size:.1+.16*e,radius:1.8+2.4*e,damage:Math.round(45+(Hl.body-45)*e),min:Math.round(15+20*e)}}}_startReload(){this._charge=0,super._startReload()}update(e){super.update(e);let t=performance.now()-this._lastFireMs<6e4/Hl.rpm;this._triggerHeld&&!this.reloading&&!t&&this.ammo>0?this._charge=Math.min(1,this.charge+e/Ul):!this._triggerHeld&&this.charge<Wl&&(this._charge=Math.max(0,this.charge-e*4))}},Kl=60,ql=120,Jl=2.5,Yl=.45,Xl=class{constructor(e,t,n,r){this.camera=e,this.pitchObj=t,this.rootObj=n,this.hitObjects=r,this.ammo=1,this.magSize=1,this.reloading=!1,this._cooldown=0,this._triggerHeld=!1,this._lastTrigger=!1,this._swingTimer=0,this._swinging=!1,this._raycaster=new qe,this._raycaster.layers.enable(1),this._raycaster.far=Jl;let i=e.children.length;this._buildViewmodel(e),this._vmObjects=e.children.slice(i)}get energyColor(){return 65450}dispose(){for(let e of this._vmObjects)this.camera.remove(e),e.geometry&&e.geometry.dispose(),e.material&&e.material.dispose();this._vmObjects=[]}setTrigger(e){this._lastTrigger=this._triggerHeld,this._triggerHeld=e}tryFire(){return!this._triggerHeld||this._lastTrigger||this._cooldown>0?null:(this._cooldown=Yl,this._swinging=!0,this._swingTimer=.12,this._vm.position.z=-.45,this._vm.rotation.x=-.4,this._muzzleLight.intensity=5,this._doMeleeCheck())}startReload(){}get reloadProgress(){return 0}update(e){if(this._cooldown>0&&(this._cooldown-=e),this._swinging&&(this._swingTimer-=e,this._swingTimer<=0&&(this._swinging=!1,this._vm.position.z=-.35,this._vm.rotation.x=0)),this._bladeMat){let e=.7+Math.sin(performance.now()*.004)*.3;this._bladeMat.emissiveIntensity=e}this._muzzleLight.intensity>0&&(this._muzzleLight.intensity=Math.max(0,this._muzzleLight.intensity-e*30))}_buildViewmodel(e){let t=new P(.028,.022,.12),n=new ht({color:2236979});this._vm=new R(t,n),this._vm.position.set(.13,-.11,-.35),e.add(this._vm);let r=new P(.012,.05,.014),i=new ht({color:3359829}),a=new R(r,i);a.position.set(.13,-.11,-.3),e.add(a);let o=new P(.014,.008,.35);this._bladeMat=new ht({color:65450,emissive:65450,emissiveIntensity:.9});let s=new R(o,this._bladeMat);s.position.set(.13,-.11,-.525),e.add(s);let c=new ht({color:52360,emissive:52360,emissiveIntensity:.5});for(let t of[.007,-.007]){let n=new P(.004,.004,.35),r=new R(n,c);r.position.set(.13,-.11+t,-.525),e.add(r)}this._muzzleLight=new ge(65450,1.2,2),this._muzzleLight.position.set(.13,-.11,-.52),e.add(this._muzzleLight)}_doMeleeCheck(){this._raycaster.setFromCamera({x:0,y:0},this.camera);let e=this._raycaster.intersectObjects(this.hitObjects,!1).filter(e=>e.object.visible).filter(e=>!Bs(e.object.userData.dummy));if(e.length===0)return{hit:!1,slash:!0};let{object:t,point:n}=e[0],r=t.userData.dummy??null,i=t.userData.isHead===!0;return r?{hit:!0,isHeadshot:i,point:n,dummy:r,slash:!0,killed:r.takeDamage(i?ql:Kl,i)}:{hit:!0,isHeadshot:!1,point:n,dummy:null,slash:!0}}},Zl=r((()=>{ArrayBuffer.isView||(ArrayBuffer.isView=e=>typeof e==`object`&&!!e&&e.buffer instanceof ArrayBuffer),typeof globalThis>`u`&&typeof window<`u`&&(window.globalThis=window),typeof FormData>`u`&&(globalThis.FormData=class{})})),Ql=n({__addDisposableResource:()=>Eu,__assign:()=>Au,__asyncDelegator:()=>vu,__asyncGenerator:()=>_u,__asyncValues:()=>yu,__await:()=>gu,__awaiter:()=>cu,__classPrivateFieldGet:()=>Cu,__classPrivateFieldIn:()=>Tu,__classPrivateFieldSet:()=>wu,__createBinding:()=>ju,__decorate:()=>tu,__disposeResources:()=>Du,__esDecorate:()=>ru,__exportStar:()=>uu,__extends:()=>$l,__generator:()=>lu,__importDefault:()=>Su,__importStar:()=>xu,__makeTemplateObject:()=>bu,__metadata:()=>su,__param:()=>nu,__propKey:()=>au,__read:()=>fu,__rest:()=>eu,__rewriteRelativeImportExtension:()=>Ou,__runInitializers:()=>iu,__setFunctionName:()=>ou,__spread:()=>pu,__spreadArray:()=>hu,__spreadArrays:()=>mu,__values:()=>du,default:()=>Fu});function $l(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Class extends value `+String(t)+` is not a constructor or null`);ku(e,t);function n(){this.constructor=e}e.prototype=t===null?Object.create(t):(n.prototype=t.prototype,new n)}function eu(e,t){var n={};for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.indexOf(r)<0&&(n[r]=e[r]);if(e!=null&&typeof Object.getOwnPropertySymbols==`function`)for(var i=0,r=Object.getOwnPropertySymbols(e);i<r.length;i++)t.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(e,r[i])&&(n[r[i]]=e[r[i]]);return n}function tu(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}function nu(e,t){return function(n,r){t(n,r,e)}}function ru(e,t,n,r,i,a){function o(e){if(e!==void 0&&typeof e!=`function`)throw TypeError(`Function expected`);return e}for(var s=r.kind,c=s===`getter`?`get`:s===`setter`?`set`:`value`,l=!t&&e?r.static?e:e.prototype:null,u=t||(l?Object.getOwnPropertyDescriptor(l,r.name):{}),d,f=!1,p=n.length-1;p>=0;p--){var m={};for(var h in r)m[h]=h===`access`?{}:r[h];for(var h in r.access)m.access[h]=r.access[h];m.addInitializer=function(e){if(f)throw TypeError(`Cannot add initializers after decoration has completed`);a.push(o(e||null))};var g=(0,n[p])(s===`accessor`?{get:u.get,set:u.set}:u[c],m);if(s===`accessor`){if(g===void 0)continue;if(typeof g!=`object`||!g)throw TypeError(`Object expected`);(d=o(g.get))&&(u.get=d),(d=o(g.set))&&(u.set=d),(d=o(g.init))&&i.unshift(d)}else(d=o(g))&&(s===`field`?i.unshift(d):u[c]=d)}l&&Object.defineProperty(l,r.name,u),f=!0}function iu(e,t,n){for(var r=arguments.length>2,i=0;i<t.length;i++)n=r?t[i].call(e,n):t[i].call(e);return r?n:void 0}function au(e){return typeof e==`symbol`?e:`${e}`}function ou(e,t,n){return typeof t==`symbol`&&(t=t.description?`[${t.description}]`:``),Object.defineProperty(e,"name",{configurable:!0,value:n?`${n} ${t}`:t})}function su(e,t){if(typeof Reflect==`object`&&typeof Reflect.metadata==`function`)return Reflect.metadata(e,t)}function cu(e,t,n,r){function i(e){return e instanceof n?e:new n(function(t){t(e)})}return new(n||=Promise)(function(n,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?n(e.value):i(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function lu(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o=Object.create((typeof Iterator==`function`?Iterator:Object).prototype);return o.next=s(0),o.throw=s(1),o.return=s(2),typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(s){if(r)throw TypeError(`Generator is already executing.`);for(;o&&(o=0,s[0]&&(n=0)),n;)try{if(r=1,i&&(a=s[0]&2?i.return:s[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,s[1])).done)return a;switch(i=0,a&&(s=[s[0]&2,a.value]),s[0]){case 0:case 1:a=s;break;case 4:return n.label++,{value:s[1],done:!1};case 5:n.label++,i=s[1],s=[0];continue;case 7:s=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(s[0]===6||s[0]===2)){n=0;continue}if(s[0]===3&&(!a||s[1]>a[0]&&s[1]<a[3])){n.label=s[1];break}if(s[0]===6&&n.label<a[1]){n.label=a[1],a=s;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(s);break}a[2]&&n.ops.pop(),n.trys.pop();continue}s=t.call(e,n)}catch(e){s=[6,e],i=0}finally{r=a=0}if(s[0]&5)throw s[1];return{value:s[0]?s[1]:void 0,done:!0}}}function uu(e,t){for(var n in e)n!=="default"&&!Object.prototype.hasOwnProperty.call(t,n)&&ju(t,e,n)}function du(e){var t=typeof Symbol==`function`&&Symbol.iterator,n=t&&e[t],r=0;if(n)return n.call(e);if(e&&typeof e.length==`number`)return{next:function(){return e&&r>=e.length&&(e=void 0),{value:e&&e[r++],done:!e}}};throw TypeError(t?`Object is not iterable.`:`Symbol.iterator is not defined.`)}function fu(e,t){var n=typeof Symbol==`function`&&e[Symbol.iterator];if(!n)return e;var r=n.call(e),i,a=[],o;try{for(;(t===void 0||t-->0)&&!(i=r.next()).done;)a.push(i.value)}catch(e){o={error:e}}finally{try{i&&!i.done&&(n=r.return)&&n.call(r)}finally{if(o)throw o.error}}return a}function pu(){for(var e=[],t=0;t<arguments.length;t++)e=e.concat(fu(arguments[t]));return e}function mu(){for(var e=0,t=0,n=arguments.length;t<n;t++)e+=arguments[t].length;for(var r=Array(e),i=0,t=0;t<n;t++)for(var a=arguments[t],o=0,s=a.length;o<s;o++,i++)r[i]=a[o];return r}function hu(e,t,n){if(n||arguments.length===2)for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}function gu(e){return this instanceof gu?(this.v=e,this):new gu(e)}function _u(e,t,n){if(!Symbol.asyncIterator)throw TypeError(`Symbol.asyncIterator is not defined.`);var r=n.apply(e,t||[]),i,a=[];return i=Object.create((typeof AsyncIterator==`function`?AsyncIterator:Object).prototype),s(`next`),s(`throw`),s(`return`,o),i[Symbol.asyncIterator]=function(){return this},i;function o(e){return function(t){return Promise.resolve(t).then(e,d)}}function s(e,t){r[e]&&(i[e]=function(t){return new Promise(function(n,r){a.push([e,t,n,r])>1||c(e,t)})},t&&(i[e]=t(i[e])))}function c(e,t){try{l(r[e](t))}catch(e){f(a[0][3],e)}}function l(e){e.value instanceof gu?Promise.resolve(e.value.v).then(u,d):f(a[0][2],e)}function u(e){c(`next`,e)}function d(e){c(`throw`,e)}function f(e,t){e(t),a.shift(),a.length&&c(a[0][0],a[0][1])}}function vu(e){var t={},n;return r(`next`),r(`throw`,function(e){throw e}),r(`return`),t[Symbol.iterator]=function(){return this},t;function r(r,i){t[r]=e[r]?function(t){return(n=!n)?{value:gu(e[r](t)),done:!1}:i?i(t):t}:i}}function yu(e){if(!Symbol.asyncIterator)throw TypeError(`Symbol.asyncIterator is not defined.`);var t=e[Symbol.asyncIterator],n;return t?t.call(e):(e=typeof du==`function`?du(e):e[Symbol.iterator](),n={},r(`next`),r(`throw`),r(`return`),n[Symbol.asyncIterator]=function(){return this},n);function r(t){n[t]=e[t]&&function(n){return new Promise(function(r,a){n=e[t](n),i(r,a,n.done,n.value)})}}function i(e,t,n,r){Promise.resolve(r).then(function(t){e({value:t,done:n})},t)}}function bu(e,t){return Object.defineProperty?Object.defineProperty(e,"raw",{value:t}):e.raw=t,e}function xu(e){if(e&&e.__esModule)return e;var t={};if(e!=null)for(var n=Nu(e),r=0;r<n.length;r++)n[r]!=="default"&&ju(t,e,n[r]);return Mu(t,e),t}function Su(e){return e&&e.__esModule?e:{default:e}}function Cu(e,t,n,r){if(n===`a`&&!r)throw TypeError(`Private accessor was defined without a getter`);if(typeof t==`function`?e!==t||!r:!t.has(e))throw TypeError(`Cannot read private member from an object whose class did not declare it`);return n===`m`?r:n===`a`?r.call(e):r?r.value:t.get(e)}function wu(e,t,n,r,i){if(r===`m`)throw TypeError(`Private method is not writable`);if(r===`a`&&!i)throw TypeError(`Private accessor was defined without a setter`);if(typeof t==`function`?e!==t||!i:!t.has(e))throw TypeError(`Cannot write private member to an object whose class did not declare it`);return r===`a`?i.call(e,n):i?i.value=n:t.set(e,n),n}function Tu(e,t){if(t===null||typeof t!=`object`&&typeof t!=`function`)throw TypeError(`Cannot use 'in' operator on non-object`);return typeof e==`function`?t===e:e.has(t)}function Eu(e,t,n){if(t!=null){if(typeof t!=`object`&&typeof t!=`function`)throw TypeError(`Object expected.`);var r,i;if(n){if(!Symbol.asyncDispose)throw TypeError(`Symbol.asyncDispose is not defined.`);r=t[Symbol.asyncDispose]}if(r===void 0){if(!Symbol.dispose)throw TypeError(`Symbol.dispose is not defined.`);r=t[Symbol.dispose],n&&(i=r)}if(typeof r!=`function`)throw TypeError(`Object not disposable.`);i&&(r=function(){try{i.call(this)}catch(e){return Promise.reject(e)}}),e.stack.push({value:t,dispose:r,async:n})}else n&&e.stack.push({async:!0});return t}function Du(e){function t(t){e.error=e.hasError?new Pu(t,e.error,`An error was suppressed during disposal.`):t,e.hasError=!0}var n,r=0;function i(){for(;n=e.stack.pop();)try{if(!n.async&&r===1)return r=0,e.stack.push(n),Promise.resolve().then(i);if(n.dispose){var a=n.dispose.call(n.value);if(n.async)return r|=2,Promise.resolve(a).then(i,function(e){return t(e),i()})}else r|=1}catch(e){t(e)}if(r===1)return e.hasError?Promise.reject(e.error):Promise.resolve();if(e.hasError)throw e.error}return i()}function Ou(e,t){return typeof e==`string`&&/^\.\.?\//.test(e)?e.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i,function(e,n,r,i,a){return n?t?`.jsx`:`.js`:r&&(!i||!a)?e:r+i+`.`+a.toLowerCase()+`js`}):e}var ku,Au,ju,Mu,Nu,Pu,Fu,Iu=t((()=>{ku=function(e,t){return ku=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)Object.prototype.hasOwnProperty.call(t,n)&&(e[n]=t[n])},ku(e,t)},Au=function(){return Au=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n],t)Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e},Au.apply(this,arguments)},ju=Object.create?(function(e,t,n,r){r===void 0&&(r=n);var i=Object.getOwnPropertyDescriptor(t,n);(!i||(`get`in i?!t.__esModule:i.writable||i.configurable))&&(i={enumerable:!0,get:function(){return t[n]}}),Object.defineProperty(e,r,i)}):(function(e,t,n,r){r===void 0&&(r=n),e[r]=t[n]}),Mu=Object.create?(function(e,t){Object.defineProperty(e,"default",{enumerable:!0,value:t})}):function(e,t){e.default=t},Nu=function(e){return Nu=Object.getOwnPropertyNames||function(e){var t=[];for(var n in e)Object.prototype.hasOwnProperty.call(e,n)&&(t[t.length]=n);return t},Nu(e)},Pu=typeof SuppressedError==`function`?SuppressedError:function(e,t,n){var r=Error(n);return r.name=`SuppressedError`,r.error=e,r.suppressed=t,r},Fu={__extends:$l,__assign:Au,__rest:eu,__decorate:tu,__param:nu,__esDecorate:ru,__runInitializers:iu,__propKey:au,__setFunctionName:ou,__metadata:su,__awaiter:cu,__generator:lu,__createBinding:ju,__exportStar:uu,__values:du,__read:fu,__spread:pu,__spreadArrays:mu,__spreadArray:hu,__await:gu,__asyncGenerator:_u,__asyncDelegator:vu,__asyncValues:yu,__makeTemplateObject:bu,__importStar:xu,__importDefault:Su,__classPrivateFieldGet:Cu,__classPrivateFieldSet:wu,__classPrivateFieldIn:Tu,__addDisposableResource:Eu,__disposeResources:Du,__rewriteRelativeImportExtension:Ou}})),Lu=r((e=>{e.CloseCode=void 0,(function(e){e[e.CONSENTED=4e3]=`CONSENTED`,e[e.DEVMODE_RESTART=4010]=`DEVMODE_RESTART`})(e.CloseCode||={});var t=class extends Error{constructor(e,t){super(t),this.name=`ServerError`,this.code=e}};e.AbortError=class extends Error{constructor(e){super(e),this.name=`AbortError`}},e.ServerError=t})),Ru=r(((e,t)=>{(function(n,r){typeof e==`object`&&t!==void 0?r(e):typeof define==`function`&&define.amd?define([`exports`],r):(n=typeof globalThis<`u`?globalThis:n||self,r(n.schema={}))})(e,(function(e){e.OPERATION=void 0,(function(e){e[e.ADD=128]=`ADD`,e[e.REPLACE=0]=`REPLACE`,e[e.DELETE=64]=`DELETE`,e[e.DELETE_AND_MOVE=96]=`DELETE_AND_MOVE`,e[e.MOVE_AND_ADD=160]=`MOVE_AND_ADD`,e[e.DELETE_AND_ADD=192]=`DELETE_AND_ADD`,e[e.CLEAR=10]=`CLEAR`,e[e.REVERSE=15]=`REVERSE`,e[e.MOVE=32]=`MOVE`,e[e.DELETE_BY_REFID=33]=`DELETE_BY_REFID`,e[e.ADD_BY_REFID=129]=`ADD_BY_REFID`})(e.OPERATION||={}),Symbol.metadata??=Symbol.for(`Symbol.metadata`);let t=`~track`,n=`~encoder`,r=`~decoder`,i=`~filter`,a=`~getByIndex`,o=`~deleteByIndex`,s=`~changes`,c=`~childType`,l=`~onEncodeEnd`,u=`~onDecodeEnd`,d=`~descriptors`,f=`~__numFields`,p=`~__refTypeFieldIndexes`,m=`~__viewFieldIndexes`,h=`$__fieldIndexesByViewTag`;try{new TextEncoder}catch{}let g=new ArrayBuffer(8),_=new Int32Array(g),v=new Float32Array(g),y=new Float64Array(g),b=new BigInt64Array(g),x=typeof Buffer<`u`&&Buffer.byteLength?Buffer.byteLength:function(e,t){for(var n=0,r=0,i=0,a=e.length;i<a;i++)n=e.charCodeAt(i),n<128?r+=1:n<2048?r+=2:n<55296||n>=57344?r+=3:(i++,r+=4);return r};function S(e,t,n){for(var r=0,i=0,a=t.length;i<a;i++)r=t.charCodeAt(i),r<128?e[n.offset++]=r:r<2048?(e[n.offset]=192|r>>6,e[n.offset+1]=128|r&63,n.offset+=2):r<55296||r>=57344?(e[n.offset]=224|r>>12,e[n.offset+1]=128|r>>6&63,e[n.offset+2]=128|r&63,n.offset+=3):(i++,r=65536+((r&1023)<<10|t.charCodeAt(i)&1023),e[n.offset]=240|r>>18,e[n.offset+1]=128|r>>12&63,e[n.offset+2]=128|r>>6&63,e[n.offset+3]=128|r&63,n.offset+=4)}function C(e,t,n){e[n.offset++]=t&255}function w(e,t,n){e[n.offset++]=t&255}function T(e,t,n){e[n.offset++]=t&255,e[n.offset++]=t>>8&255}function E(e,t,n){e[n.offset++]=t&255,e[n.offset++]=t>>8&255}function D(e,t,n){e[n.offset++]=t&255,e[n.offset++]=t>>8&255,e[n.offset++]=t>>16&255,e[n.offset++]=t>>24&255}function O(e,t,n){let r=t>>24,i=t>>16,a=t>>8,o=t;e[n.offset++]=o&255,e[n.offset++]=a&255,e[n.offset++]=i&255,e[n.offset++]=r&255}function ee(e,t,n){let r=Math.floor(t/2**32);O(e,t>>>0,n),O(e,r,n)}function k(e,t,n){let r=t/2**32|0;O(e,t>>>0,n),O(e,r,n)}function A(e,t,n){b[0]=BigInt.asIntN(64,t),D(e,_[0],n),D(e,_[1],n)}function te(e,t,n){b[0]=BigInt.asIntN(64,t),D(e,_[0],n),D(e,_[1],n)}function j(e,t,n){v[0]=t,D(e,_[0],n)}function ne(e,t,n){y[0]=t,D(e,_[0],n),D(e,_[1],n)}function re(e,t,n){e[n.offset++]=+!!t}function ie(e,t,n){t||=``;let r=x(t,`utf8`),i=0;if(r<32)e[n.offset++]=r|160,i=1;else if(r<256)e[n.offset++]=217,e[n.offset++]=r%255,i=2;else if(r<65536)e[n.offset++]=218,E(e,r,n),i=3;else if(r<4294967296)e[n.offset++]=219,O(e,r,n),i=5;else throw Error(`String too long`);return S(e,t,n),i+r}function ae(e,t,n){return isNaN(t)?ae(e,0,n):isFinite(t)?t===(t|0)?t>=0?t<128?(e[n.offset++]=t&255,1):t<256?(e[n.offset++]=204,e[n.offset++]=t&255,2):t<65536?(e[n.offset++]=205,E(e,t,n),3):t<4294967296?(e[n.offset++]=206,O(e,t,n),5):(e[n.offset++]=207,k(e,t,n),9):t>=-32?(e[n.offset++]=224|t+32,1):t>=-128?(e[n.offset++]=208,C(e,t,n),2):t>=-32768?(e[n.offset++]=209,T(e,t,n),3):t>=-2147483648?(e[n.offset++]=210,D(e,t,n),5):(e[n.offset++]=211,ee(e,t,n),9):Math.abs(t)<=34028235e31&&(v[0]=t,Math.abs(Math.abs(v[0])-Math.abs(t))<1e-4)?(e[n.offset++]=202,j(e,t,n),5):(e[n.offset++]=203,ne(e,t,n),9):ae(e,t>0?2**53-1:-(2**53-1),n)}let M={int8:C,uint8:w,int16:T,uint16:E,int32:D,uint32:O,int64:ee,uint64:k,bigint64:A,biguint64:te,float32:j,float64:ne,boolean:re,string:ie,number:ae,utf8Write:S,utf8Length:x},oe=new ArrayBuffer(8),se=new Int32Array(oe),ce=new Float32Array(oe),le=new Float64Array(oe),N=new BigUint64Array(oe),ue=new BigInt64Array(oe);function de(e,t,n){n>e.length-t.offset&&(n=e.length-t.offset);for(var r=``,i=0,a=t.offset,o=t.offset+n;a<o;a++){var s=e[a];if(!(s&128))r+=String.fromCharCode(s);else if((s&224)==192)r+=String.fromCharCode((s&31)<<6|e[++a]&63);else if((s&240)==224)r+=String.fromCharCode((s&15)<<12|(e[++a]&63)<<6|e[++a]&63);else if((s&248)==240)i=(s&7)<<18|(e[++a]&63)<<12|(e[++a]&63)<<6|e[++a]&63,i>=65536?(i-=65536,r+=String.fromCharCode((i>>>10)+55296,(i&1023)+56320)):r+=String.fromCharCode(i);else{console.error(`decode.utf8Read(): Invalid byte `+s+` at offset `+a+`. Skip to end of string: `+(t.offset+n));break}}return t.offset+=n,r}function fe(e,t){return pe(e,t)<<24>>24}function pe(e,t){return e[t.offset++]}function me(e,t){return he(e,t)<<16>>16}function he(e,t){return e[t.offset++]|e[t.offset++]<<8}function ge(e,t){return e[t.offset++]|e[t.offset++]<<8|e[t.offset++]<<16|e[t.offset++]<<24}function _e(e,t){return ge(e,t)>>>0}function ve(e,t){return se[0]=ge(e,t),ce[0]}function ye(e,t){return se[0]=ge(e,t),se[1]=ge(e,t),le[0]}function be(e,t){let n=_e(e,t);return ge(e,t)*2**32+n}function xe(e,t){let n=_e(e,t);return _e(e,t)*2**32+n}function Se(e,t){return se[0]=ge(e,t),se[1]=ge(e,t),ue[0]}function Ce(e,t){return se[0]=ge(e,t),se[1]=ge(e,t),N[0]}function we(e,t){return pe(e,t)>0}function Te(e,t){let n=e[t.offset++],r;return n<192?r=n&31:n===217?r=pe(e,t):n===218?r=he(e,t):n===219&&(r=_e(e,t)),de(e,t,r)}function Ee(e,t){let n=e[t.offset++];if(n<128)return n;if(n===202)return ve(e,t);if(n===203)return ye(e,t);if(n===204)return pe(e,t);if(n===205)return he(e,t);if(n===206)return _e(e,t);if(n===207)return xe(e,t);if(n===208)return fe(e,t);if(n===209)return me(e,t);if(n===210)return ge(e,t);if(n===211)return be(e,t);if(n>223)return(255-n+1)*-1}function De(e,t){let n=e[t.offset];return n<192&&n>160||n===217||n===218||n===219}let Oe={utf8Read:de,int8:fe,uint8:pe,int16:me,uint16:he,int32:ge,uint32:_e,float32:ve,float64:ye,int64:be,uint64:xe,bigint64:Se,biguint64:Ce,boolean:we,string:Te,number:Ee,stringCheck:De},ke={},Ae=new Map;function je(e,t){t.constructor&&(Ae.set(t.constructor,e),ke[e]=t),t.encode&&(M[e]=t.encode),t.decode&&(Oe[e]=t.decode)}function Me(e){return ke[e]}function Ne(e){for(let t in e)je(t,e[t]);return e=>ut(e)}class Pe{static{this.inheritedTypes=new Map}static{this.cachedContexts=new Map}static register(e){let t=Object.getPrototypeOf(e);if(t!==yt){let n=Pe.inheritedTypes.get(t);n||(n=new Set,Pe.inheritedTypes.set(t,n)),n.add(e)}}static cache(e){let t=Pe.cachedContexts.get(e);return t||(t=new Pe(e),Pe.cachedContexts.set(e,t)),t}constructor(e){this.types={},this.schemas=new Map,this.hasFilters=!1,this.parentFiltered={},e&&this.discoverTypes(e)}has(e){return this.schemas.has(e)}get(e){return this.types[e]}add(e,t=this.schemas.size){return!this.schemas.has(e)&&(this.types[t]=e,e[Symbol.metadata]===void 0&&Le.initialize(e),this.schemas.set(e,t),!0)}getTypeId(e){return this.schemas.get(e)}discoverTypes(e,t,n,r){if(r&&this.registerFilteredByParent(e,t,n),!this.add(e))return;Pe.inheritedTypes.get(e)?.forEach(e=>{this.discoverTypes(e,t,n,r)});let i=e;for(;(i=Object.getPrototypeOf(i))&&i!==yt&&i!==Function.prototype;)this.discoverTypes(i);let a=e[Symbol.metadata]??={};a[m]&&(this.hasFilters=!0);for(let t in a){let n=t,i=a[n].type,o=a[n].tag!==void 0;if(typeof i!=`string`){if(typeof i==`function`)this.discoverTypes(i,e,n,r||o);else{let t=Object.values(i)[0];if(typeof t==`string`)continue;this.discoverTypes(t,e,n,r||o)}}}}registerFilteredByParent(e,t,n){let r=`${this.schemas.get(e)??this.schemas.size}`;t&&(r+=`-${this.schemas.get(t)}`),r+=`-${n}`,this.parentFiltered[r]=!0}debug(){let e=``;for(let t in this.parentFiltered){let n=t.split(`-`).map(Number),r=n.pop();e+=`
		`,e+=`${t}: ${n.reverse().map((e,t)=>{let n=this.types[e],i=n[Symbol.metadata],a=n.name;return t===0&&(a+=`[${i[r].name}]`),`${a}`}).join(` -> `)}`}return`TypeContext ->\n\tSchema types: ${this.schemas.size}\n\thasFilters: ${this.hasFilters}\n\tparentFiltered:${e}`}}function Fe(e){if(Array.isArray(e))return{array:Fe(e[0])};if(e.type!==void 0)return e.type;if(Ie(e))return Object.keys(e).every(t=>typeof e[t]==`string`)?`string`:`number`;if(typeof e==`object`&&e){let t=Object.keys(e).find(e=>ke[e]!==void 0);if(t)return e[t]=Fe(e[t]),e}return e}function Ie(e){if(typeof e==`function`&&e[Symbol.metadata])return!1;let t=Object.keys(e),n=t.filter(e=>/\d+/.test(e));return!!(n.length>0&&n.length===t.length/2&&e[e[n[0]]]==n[0]||t.length>0&&t.every(t=>typeof e[t]==`string`&&e[t]===t))}let Le={addField(e,t,n,r,i){if(t>64)throw Error(`Can't define field '${n}'.\nSchema instances may only have up to 64 fields.`);e[t]=Object.assign(e[t]||{},{type:Fe(r),index:t,name:n}),Object.defineProperty(e,d,{value:e[d]||{},enumerable:!1,configurable:!0}),i?(e[d][n]=i,e[d][`_${n}`]={value:void 0,writable:!0,enumerable:!1,configurable:!0}):e[d][n]={value:void 0,writable:!0,enumerable:!0,configurable:!0},Object.defineProperty(e,f,{value:t,enumerable:!1,configurable:!0}),Object.defineProperty(e,n,{value:t,enumerable:!1,configurable:!0}),typeof e[t].type!=`string`&&(e[p]===void 0&&Object.defineProperty(e,p,{value:[],enumerable:!1,configurable:!0}),e[p].push(t))},setTag(e,t,n){let r=e[t],i=e[r];i.tag=n,e[m]||(Object.defineProperty(e,m,{value:[],enumerable:!1,configurable:!0}),Object.defineProperty(e,h,{value:{},enumerable:!1,configurable:!0})),e[m].push(r),e[h][n]||(e[h][n]=[]),e[h][n].push(r)},setFields(e,i){let a=e.prototype.constructor;Pe.register(a);let o=Object.getPrototypeOf(a),s=o&&o[Symbol.metadata],c=Le.initialize(a);a[t]||(a[t]=yt[t]),a[n]||(a[n]=yt[n]),a[r]||(a[r]=yt[r]),a.prototype.toJSON||(a.prototype.toJSON=yt.prototype.toJSON);let l=c[f]??(s&&s[f])??-1;l++;for(let e in i){let t=Fe(i[e]),n=typeof Object.keys(t)[0]==`string`&&Me(Object.keys(t)[0]),r=n?Object.values(t)[0]:t;Le.addField(c,l,e,t,dt(`_${e}`,l,r,n)),l++}return e},isDeprecated(e,t){return e[t].deprecated===!0},init(e){let t={};e[Symbol.metadata]=t,Object.defineProperty(t,f,{value:0,enumerable:!1,configurable:!0})},initialize(e){let t=Object.getPrototypeOf(e),n=t[Symbol.metadata],r=e[Symbol.metadata]??Object.create(null);return t!==yt&&r===n&&(r=Object.create(null),n&&(Object.setPrototypeOf(r,n),Object.defineProperty(r,f,{value:n[f],enumerable:!1,configurable:!0,writable:!0}),n[m]!==void 0&&(Object.defineProperty(r,m,{value:[...n[m]],enumerable:!1,configurable:!0,writable:!0}),Object.defineProperty(r,h,{value:{...n[h]},enumerable:!1,configurable:!0,writable:!0})),n[p]!==void 0&&Object.defineProperty(r,p,{value:[...n[p]],enumerable:!1,configurable:!0,writable:!0}),Object.defineProperty(r,d,{value:{...n[d]},enumerable:!1,configurable:!0,writable:!0}))),Object.defineProperty(e,Symbol.metadata,{value:r,writable:!1,configurable:!0}),r},isValidInstance(e){return e.constructor[Symbol.metadata]&&Object.prototype.hasOwnProperty.call(e.constructor[Symbol.metadata],f)},getFields(e){let t=e[Symbol.metadata],n={};for(let e=0;e<=t[f];e++)n[t[e].name]=t[e].type;return n},hasViewTagAtIndex(e,t){return e?.[m]?.includes(t)}};function P(e){return{indexes:{},operations:[],queueRootNode:e}}function Re(){return{next:void 0,tail:void 0}}function ze(e,t){let n=e.indexes[t];n===void 0?e.indexes[t]=e.operations.push(t)-1:e.operations[n]=t}function Be(e,t){let n=e.indexes[t];n===void 0&&(n=Object.values(e.indexes).at(-1),t=Object.entries(e.indexes).find(([e,t])=>t===n)?.[0]),e.operations[n]=void 0,delete e.indexes[t]}class Ve{constructor(e){this.isFiltered=!1,this.indexedOperations={},this.changes={indexes:{},operations:[]},this.allChanges={indexes:{},operations:[]},this.isNew=!0,this.ref=e,this.metadata=e.constructor[Symbol.metadata],this.metadata?.[m]&&(this.allFilteredChanges={indexes:{},operations:[]},this.filteredChanges={indexes:{},operations:[]})}setRoot(e){this.root=e;let t=this.root.add(this);this.checkIsFiltered(this.parent,this.parentIndex,t),t&&this.forEachChild((t,n)=>{t.root===e?e.add(t):t.setRoot(e)})}setParent(e,t,n){if(this.addParent(e,n),!t)return;let r=t.add(this);t!==this.root&&(this.root=t,this.checkIsFiltered(e,n,r)),r&&this.forEachChild((e,n)=>{e.root===t?(t.add(e),t.moveNextToParent(e)):e.setParent(this.ref,t,n)})}forEachChild(e){if(this.ref[c]){if(typeof this.ref[c]!=`string`)for(let[t,n]of this.ref.entries())n&&e(n[s],this.indexes?.[t]??t)}else for(let t of this.metadata?.[p]??[]){let n=this.metadata[t],r=this.ref[n.name];r&&e(r[s],t)}}operation(e){this.filteredChanges===void 0?(this.changes.operations.push(-e),this.root?.enqueueChangeTree(this,`changes`)):(this.filteredChanges.operations.push(-e),this.root?.enqueueChangeTree(this,`filteredChanges`))}change(t,n=e.OPERATION.ADD){let r=this.isFiltered||this.metadata?.[t]?.tag!==void 0,i=r?this.filteredChanges:this.changes,a=this.indexedOperations[t];if(!a||a===e.OPERATION.DELETE){let r=a&&a===e.OPERATION.DELETE?e.OPERATION.DELETE_AND_ADD:n;this.indexedOperations[t]=r}ze(i,t),r?(ze(this.allFilteredChanges,t),this.root&&(this.root.enqueueChangeTree(this,`filteredChanges`),this.root.enqueueChangeTree(this,`allFilteredChanges`))):(ze(this.allChanges,t),this.root?.enqueueChangeTree(this,`changes`))}shiftChangeIndexes(e){let t=this.isFiltered?this.filteredChanges:this.changes,n={},r={};for(let i in this.indexedOperations)n[Number(i)+e]=this.indexedOperations[i],r[Number(i)+e]=t.indexes[i];this.indexedOperations=n,t.indexes=r,t.operations=t.operations.map(t=>t+e)}shiftAllChangeIndexes(e,t=0){this.filteredChanges===void 0||this._shiftAllChangeIndexes(e,t,this.allFilteredChanges),this._shiftAllChangeIndexes(e,t,this.allChanges)}_shiftAllChangeIndexes(e,t=0,n){let r={},i=0;for(let e in n.indexes)r[i++]=n.indexes[e];n.indexes=r;for(let r=0;r<n.operations.length;r++){let i=n.operations[r];i>t&&(n.operations[r]=i+e)}}indexedOperation(e,t,n=e){this.indexedOperations[e]=t,this.filteredChanges===void 0?(ze(this.allChanges,n),ze(this.changes,e),this.root?.enqueueChangeTree(this,`changes`)):(ze(this.allFilteredChanges,n),ze(this.filteredChanges,e),this.root?.enqueueChangeTree(this,`filteredChanges`))}getType(e){return this.ref[c]||this.metadata[e].type}getChange(e){return this.indexedOperations[e]}getValue(e,t=!1){return this.ref[a](e,t)}delete(t,n,r=t){if(t===void 0){try{throw Error(`@colyseus/schema ${this.ref.constructor.name}: trying to delete non-existing index '${t}'`)}catch(e){console.warn(e)}return}let i=this.filteredChanges===void 0?this.changes:this.filteredChanges;this.indexedOperations[t]=n??e.OPERATION.DELETE,ze(i,t),Be(this.allChanges,r);let a=this.getValue(t);return a&&a[s]&&this.root?.remove(a[s]),this.filteredChanges===void 0?this.root?.enqueueChangeTree(this,`changes`):(Be(this.allFilteredChanges,r),this.root?.enqueueChangeTree(this,`filteredChanges`)),a}endEncode(e){this.indexedOperations={},this[e]=P(),this.ref[l]?.(),this.isNew=!1}discard(e=!1){this.ref[l]?.(),this.indexedOperations={},this.changes=P(this.changes.queueRootNode),this.filteredChanges!==void 0&&(this.filteredChanges=P(this.filteredChanges.queueRootNode)),e&&(this.allChanges=P(this.allChanges.queueRootNode),this.allFilteredChanges!==void 0&&(this.allFilteredChanges=P(this.allFilteredChanges.queueRootNode)))}discardAll(){let e=Object.keys(this.indexedOperations);for(let t=0,n=e.length;t<n;t++){let n=this.getValue(Number(e[t]));n&&n[s]&&n[s].discardAll()}this.discard()}get changed(){return Object.entries(this.indexedOperations).length>0}checkIsFiltered(e,t,n){this.root.types.hasFilters&&(this._checkFilteredByParent(e,t),this.filteredChanges!==void 0&&(this.root?.enqueueChangeTree(this,`filteredChanges`),n&&this.root?.enqueueChangeTree(this,`allFilteredChanges`))),this.isFiltered||(this.root?.enqueueChangeTree(this,`changes`),n&&this.root?.enqueueChangeTree(this,`allChanges`))}_checkFilteredByParent(e,t){if(!e)return;let n=Le.isValidInstance(this.ref)?this.ref.constructor:this.ref[c],r,i=!Le.isValidInstance(e);i?(r=e[s],e=r.parent,t=r.parentIndex):r=e[s];let a=e.constructor,o=`${this.root.types.getTypeId(n)}`;a&&(o+=`-${this.root.types.schemas.get(a)}`),o+=`-${t}`;let l=Le.hasViewTagAtIndex(a?.[Symbol.metadata],t);this.isFiltered=e[s].isFiltered||this.root.types.parentFiltered[o]||l,this.isFiltered&&(this.isVisibilitySharedWithParent=r.isFiltered&&typeof n!=`string`&&!l&&i,this.filteredChanges||(this.filteredChanges=P(),this.allFilteredChanges=P()),this.changes.operations.length>0&&(this.changes.operations.forEach(e=>ze(this.filteredChanges,e)),this.allChanges.operations.forEach(e=>ze(this.allFilteredChanges,e)),this.changes=P(),this.allChanges=P()))}get parent(){return this.parentChain?.ref}get parentIndex(){return this.parentChain?.index}addParent(e,t){this.hasParent((t,n)=>t[s]===e[s])?this.parentChain.index=t:this.parentChain={ref:e,index:t,next:this.parentChain}}removeParent(e=this.parent){let t=this.parentChain,n=null;for(;t;){if(t.ref[s]===e[s])return n?n.next=t.next:this.parentChain=t.next,!0;n=t,t=t.next}return this.parentChain===void 0}findParent(e){let t=this.parentChain;for(;t;){if(e(t.ref,t.index))return t;t=t.next}}hasParent(e){return this.findParent(e)!==void 0}getAllParents(){let e=[],t=this.parentChain;for(;t;)e.push({ref:t.ref,index:t.index}),t=t.next;return e}}function He(t,n,r,i,a,o){typeof r==`string`?M[r]?.(n,i,o):r[Symbol.metadata]===void 0?M.number(n,i[s].refId,o):(M.number(n,i[s].refId,o),(a&e.OPERATION.ADD)===e.OPERATION.ADD&&t.tryEncodeTypeId(n,r,i.constructor,o))}let F=function(t,n,r,i,a,o,s,c,l){if(n[o.offset++]=(i|a)&255,a===e.OPERATION.DELETE)return;let u=r.ref,d=l[i];He(t,n,l[i].type,u[d.name],a,o)},Ue=function(t,n,r,i,o,s){if(n[s.offset++]=o&255,M.number(n,i,s),o===e.OPERATION.DELETE)return;let l=r.ref;if((o&e.OPERATION.ADD)===e.OPERATION.ADD&&typeof l.set==`function`){let e=r.ref.$indexes.get(i);M.string(n,e,s)}let u=l[c];He(t,n,u,l[a](i),o,s)},We=function(t,n,r,i,a,o,c,l){let u=r.ref,d=l&&r.isFiltered&&typeof r.getType(i)!=`string`,f;if(d){let t=u.tmpItems[i];if(!t)return;f=t[s].refId,a===e.OPERATION.DELETE?a=e.OPERATION.DELETE_BY_REFID:a===e.OPERATION.ADD&&(a=e.OPERATION.ADD_BY_REFID)}else f=i;n[o.offset++]=a&255,M.number(n,f,o),a!==e.OPERATION.DELETE&&a!==e.OPERATION.DELETE_BY_REFID&&He(t,n,r.getType(i),r.getValue(i,c),a,o)};function Ge(t,n,r,i,s,l,u,d){let f=t.root,p=r[a](i),m;if((n&e.OPERATION.DELETE)===e.OPERATION.DELETE){let t=f.refIds.get(p);t!==void 0&&f.removeRef(t),n!==e.OPERATION.DELETE_AND_ADD&&r[o](i),m=void 0}if(n!==e.OPERATION.DELETE){if(yt.is(s)){let r=Oe.number(l,u);if(m=f.refs.get(r),(n&e.OPERATION.ADD)===e.OPERATION.ADD){let i=t.getInstanceType(l,u,s);m||=t.createInstanceOfType(i),f.addRef(r,m,m!==p||n===e.OPERATION.DELETE_AND_ADD&&m===p)}}else if(typeof s==`string`)m=Oe[s](l,u);else{let t=Me(Object.keys(s)[0]),r=Oe.number(l,u),i=f.refs.has(r)?p||f.refs.get(r):new t.constructor;if(m=i.clone(!0),m[c]=Object.values(s)[0],p){let t=f.refIds.get(p);if(t!==void 0&&r!==t){let n=p.entries(),r;for(;(r=n.next())&&!r.done;){let[n,i]=r.value;typeof i==`object`&&(t=f.refIds.get(i),f.removeRef(t)),d.push({ref:p,refId:t,op:e.OPERATION.DELETE,field:n,value:void 0,previousValue:i})}}}f.addRef(r,m,i!==p||n===e.OPERATION.DELETE_AND_ADD&&i===p)}}return{value:m,previousValue:p}}let I=function(e,t,n,r,i){let a=t[n.offset++],o=r.constructor[Symbol.metadata],s=a>>6<<6,c=a%(s||255),l=o[c];if(l===void 0)return console.warn(`@colyseus/schema: field not defined at`,{index:c,ref:r.constructor.name,metadata:o}),-1;let{value:u,previousValue:d}=Ge(e,s,r,c,l.type,t,n,i);u!=null&&(r[l.name]=u),d!==u&&i.push({ref:r,refId:e.currentRefId,op:s,field:l.name,value:u,previousValue:d})},L=function(t,n,r,i,a){let o=n[r.offset++];if(o===e.OPERATION.CLEAR){t.removeChildRefs(i,a),i.clear();return}let s=Oe.number(n,r),l=i[c],u;(o&e.OPERATION.ADD)===e.OPERATION.ADD?typeof i.set==`function`?(u=Oe.string(n,r),i.setIndex(s,u)):u=s:u=i.getIndex(s);let{value:d,previousValue:f}=Ge(t,o,i,s,l,n,r,a);if(d!=null){if(typeof i.set==`function`)i.$items.set(u,d);else if(typeof i.$setAt==`function`)i.$setAt(s,d,o);else if(typeof i.add==`function`){let e=i.add(d);typeof e==`number`&&i.setIndex(e,e)}}f!==d&&a.push({ref:i,refId:t.currentRefId,op:o,field:``,dynamicIndex:u,value:d,previousValue:f})},Ke=function(t,n,r,i,a){let s=n[r.offset++],l;if(s===e.OPERATION.CLEAR){t.removeChildRefs(i,a),i.clear();return}if(s===e.OPERATION.REVERSE){i.reverse();return}if(s===e.OPERATION.DELETE_BY_REFID){let s=Oe.number(n,r),c=t.root.refs.get(s);l=i.findIndex(e=>e===c),i[o](l),a.push({ref:i,refId:t.currentRefId,op:e.OPERATION.DELETE,field:``,dynamicIndex:l,value:void 0,previousValue:c});return}if(s===e.OPERATION.ADD_BY_REFID){let e=Oe.number(n,r),a=t.root.refs.get(e);a&&(l=i.findIndex(e=>e===a)),(l===-1||l===void 0)&&(l=i.length)}else l=Oe.number(n,r);let u=i[c],d=l,{value:f,previousValue:p}=Ge(t,s,i,l,u,n,r,a);f!=null&&f!==p&&i.$setAt(l,f,s),p!==f&&a.push({ref:i,refId:t.currentRefId,op:s,field:``,dynamicIndex:d,value:f,previousValue:p})};class qe extends Error{}function Je(e,t,n,r){let i,a=!1;switch(t){case`number`:case`int8`:case`uint8`:case`int16`:case`uint16`:case`int32`:case`uint32`:case`int64`:case`uint64`:case`float32`:case`float64`:i=`number`,isNaN(e)&&console.log(`trying to encode "NaN" in ${n.constructor.name}#${r}`);break;case`bigint64`:case`biguint64`:i=`bigint`;break;case`string`:i=`string`,a=!0;break;case`boolean`:return;default:return}if(typeof e!==i&&(!a||a&&e!==null)){let t=`'${JSON.stringify(e)}'${e&&e.constructor&&` (${e.constructor.name})`||``}`;throw new qe(`a '${i}' was expected, but ${t} was provided in ${n.constructor.name}#${r}`)}}function Ye(e,t,n,r){if(!(e instanceof t))throw new qe(`a '${t.name}' was expected, but '${e&&e.constructor.name}' was provided in ${n.constructor.name}#${r}`)}var Xe,Ze;let Qe=(e,t)=>{let n=e.toString(),r=t.toString();return n<r?-1:+(n>r)};class $e{static{this[Xe]=We}static{this[Ze]=Ke}static[(Xe=n,Ze=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.isChangeTreeVisible(e.tmpItems[t]?.[s])}static is(e){return Array.isArray(e)||e.array!==void 0}static from(e){return new $e(...Array.from(e))}constructor(...t){this.items=[],this.tmpItems=[],this.deletedIndexes={},this.isMovingItems=!1,Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0});let n=new Proxy(this,{get:(e,t)=>typeof t!=`symbol`&&!isNaN(t)?this.items[t]:Reflect.get(e,t),set:(t,n,r)=>{if(typeof n!=`symbol`&&!isNaN(n)){if(r==null)t.$deleteAt(n);else{if(r[s]){Ye(r,t[c],t,n);let i=t.items[n];t.isMovingItems?(i===void 0?r[s].isNew&&t[s].indexedOperation(Number(n),e.OPERATION.ADD):r[s].isNew?t[s].indexedOperation(Number(n),e.OPERATION.MOVE_AND_ADD):(t[s].getChange(Number(n))&e.OPERATION.DELETE)===e.OPERATION.DELETE?t[s].indexedOperation(Number(n),e.OPERATION.DELETE_AND_MOVE):t[s].indexedOperation(Number(n),e.OPERATION.MOVE),r[s].setParent(this,t[s].root,n)):t.$changeAt(Number(n),r),i!==void 0&&i[s].root?.remove(i[s])}else t.$changeAt(Number(n),r);t.items[n]=r,t.tmpItems[n]=r}return!0}return Reflect.set(t,n,r)},deleteProperty:(e,t)=>(typeof t==`number`?e.$deleteAt(t):delete e[t],!0),has:(e,t)=>typeof t!=`symbol`&&!isNaN(Number(t))?Reflect.has(this.items,t):Reflect.has(e,t)});return Object.defineProperty(this,s,{value:new Ve(n),enumerable:!1,writable:!0}),t.length>0&&this.push(...t),n}set length(e){e===0?this.clear():e<this.items.length?this.splice(e,this.length-e):console.warn(`ArraySchema: can't set .length to a higher value than its length.`)}get length(){return this.items.length}push(...t){let n=this.tmpItems.length,r=this[s];for(let i=0,a=t.length;i<a;i++,n++){let a=t[i];if(a==null)return;typeof a==`object`&&this[c]&&Ye(a,this[c],this,i),r.indexedOperation(n,e.OPERATION.ADD,this.items.length),this.items.push(a),this.tmpItems.push(a),a[s]?.setParent(this,r.root,n)}return n}pop(){let e=-1;for(let t=this.tmpItems.length-1;t>=0;t--)if(this.deletedIndexes[t]!==!0){e=t;break}if(!(e<0))return this[s].delete(e,void 0,this.items.length-1),this.deletedIndexes[e]=!0,this.items.pop()}at(e){return e<0&&(e+=this.length),this.items[e]}$changeAt(t,n){if(n==null){console.error("ArraySchema items cannot be null nor undefined; Use `deleteAt(index)` instead.");return}if(this.items[t]===n)return;let r=this.items[t]===void 0?e.OPERATION.ADD:typeof n==`object`?e.OPERATION.DELETE_AND_ADD:e.OPERATION.REPLACE,i=this[s];i.change(t,r),n[s]?.setParent(this,i.root,t)}$deleteAt(e,t){this[s].delete(e,t)}$setAt(t,n,r){t===0&&r===e.OPERATION.ADD&&this.items[t]!==void 0?this.items.unshift(n):(r===e.OPERATION.DELETE_AND_MOVE&&this.items.splice(t,1),this.items[t]=n)}clear(){if(this.items.length===0)return;let t=this[s];t.forEachChild((e,n)=>{t.root?.remove(e)}),t.discard(!0),t.operation(e.OPERATION.CLEAR),this.items.length=0,this.tmpItems.length=0}concat(...e){return new $e(...this.items.concat(...e))}join(e){return this.items.join(e)}reverse(){return this[s].operation(e.OPERATION.REVERSE),this.items.reverse(),this.tmpItems.reverse(),this}shift(){if(this.items.length===0)return;let t=this[s],n=this.tmpItems.findIndex(e=>e===this.items[0]),r=this.items.findIndex(e=>e===this.items[0]);return t.delete(n,e.OPERATION.DELETE,r),t.shiftAllChangeIndexes(-1,r),this.deletedIndexes[n]=!0,this.items.shift()}slice(e,t){let n=new $e;return n.push(...this.items.slice(e,t)),n}sort(t=Qe){this.isMovingItems=!0;let n=this[s];return this.items.sort(t).forEach((t,r)=>n.change(r,e.OPERATION.REPLACE)),this.tmpItems.sort(t),this.isMovingItems=!1,this}splice(t,n,...r){let i=this[s],a=this.items.length,o=this.tmpItems.length,c=r.length,l=[];for(let e=0;e<o;e++)this.deletedIndexes[e]!==!0&&l.push(e);if(a>t){n===void 0&&(n=a-t);for(let r=t;r<t+n;r++){let t=l[r];i.delete(t,e.OPERATION.DELETE),this.deletedIndexes[t]=!0}}else n=0;if(c>0){if(c>n)throw console.error(`Inserting more elements than deleting during ArraySchema#splice()`),Error(`ArraySchema#splice(): insertCount must be equal or lower than deleteCount.`);for(let n=0;n<c;n++){let o=(l[t]??a)+n;i.indexedOperation(o,this.deletedIndexes[o]?e.OPERATION.DELETE_AND_ADD:e.OPERATION.ADD),r[n][s]?.setParent(this,i.root,o)}}return n>c&&i.shiftAllChangeIndexes(-(n-c),l[t+c]),i.filteredChanges===void 0?i.root?.enqueueChangeTree(i,`changes`):i.root?.enqueueChangeTree(i,`filteredChanges`),this.items.splice(t,n,...r)}unshift(...t){let n=this[s];return n.shiftChangeIndexes(t.length),n.isFiltered?ze(n.filteredChanges,this.items.length):ze(n.allChanges,this.items.length),t.forEach((t,r)=>{n.change(r,e.OPERATION.ADD)}),this.tmpItems.unshift(...t),this.items.unshift(...t)}indexOf(e,t){return this.items.indexOf(e,t)}lastIndexOf(e,t=this.length-1){return this.items.lastIndexOf(e,t)}every(e,t){return this.items.every(e,t)}some(e,t){return this.items.some(e,t)}forEach(e,t){return this.items.forEach(e,t)}map(e,t){return this.items.map(e,t)}filter(e,t){return this.items.filter(e,t)}reduce(e,t){return this.items.reduce(e,t)}reduceRight(e,t){return this.items.reduceRight(e,t)}find(e,t){return this.items.find(e,t)}findIndex(e,t){return this.items.findIndex(e,t)}fill(e,t,n){throw Error(`ArraySchema#fill() not implemented`)}copyWithin(e,t,n){throw Error(`ArraySchema#copyWithin() not implemented`)}toString(){return this.items.toString()}toLocaleString(){return this.items.toLocaleString()}[Symbol.iterator](){return this.items[Symbol.iterator]()}static get[Symbol.species](){return $e}entries(){return this.items.entries()}keys(){return this.items.keys()}values(){return this.items.values()}includes(e,t){return this.items.includes(e,t)}flatMap(e,t){throw Error(`ArraySchema#flatMap() is not supported.`)}flat(e){throw Error(`ArraySchema#flat() is not supported.`)}findLast(){return this.items.findLast.apply(this.items,arguments)}findLastIndex(...e){return this.items.findLastIndex.apply(this.items,arguments)}with(e,t){let n=this.items.slice();return e<0&&(e+=this.length),n[e]=t,new $e(...n)}toReversed(){return this.items.slice().reverse()}toSorted(e){return this.items.slice().sort(e)}toSpliced(e,t,...n){return this.items.toSpliced.apply(copy,arguments)}shuffle(){return this.move(e=>{let t=this.items.length;for(;t!=0;){let e=Math.floor(Math.random()*t);t--,[this[t],this[e]]=[this[e],this[t]]}})}move(e){return this.isMovingItems=!0,e(this),this.isMovingItems=!1,this}[a](e,t=!1){return t||this.deletedIndexes[e]?this.items[e]:this.tmpItems[e]||this.items[e]}[o](e){this.items[e]=void 0,this.tmpItems[e]=void 0}[l](){this.tmpItems=this.items.slice(),this.deletedIndexes={}}[u](){this.items=this.items.filter(e=>e!==void 0),this.tmpItems=this.items.slice()}toArray(){return this.items.slice(0)}toJSON(){return this.toArray().map(e=>typeof e.toJSON==`function`?e.toJSON():e)}clone(e){let t;return e?(t=new $e,t.push(...this.items)):t=new $e(...this.map(e=>e[s]?e.clone():e)),t}}je(`array`,{constructor:$e});var et,tt;class nt{static{this[et]=Ue}static{this[tt]=L}static[(et=n,tt=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.isChangeTreeVisible((e[a](t)??e.deletedItems[t])[s])}static is(e){return e.map!==void 0}constructor(e){this.$items=new Map,this.$indexes=new Map,this.deletedItems={};let t=new Ve(this);if(t.indexes={},Object.defineProperty(this,s,{value:t,enumerable:!1,writable:!0}),e){if(e instanceof Map||e instanceof nt)e.forEach((e,t)=>this.set(t,e));else for(let t in e)this.set(t,e[t])}Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0})}[Symbol.iterator](){return this.$items[Symbol.iterator]()}get[Symbol.toStringTag](){return this.$items[Symbol.toStringTag]}static get[Symbol.species](){return nt}set(t,n){if(n==null)throw Error(`MapSchema#set('${t}', ${n}): trying to set ${n} value on '${t}'.`);typeof n==`object`&&this[c]&&Ye(n,this[c],this,t),t=t.toString();let r=this[s],i=n[s]!==void 0,a,o;if(r.indexes[t]!==void 0){a=r.indexes[t],o=e.OPERATION.REPLACE;let c=this.$items.get(t);if(c===n)return;i&&(o=e.OPERATION.DELETE_AND_ADD,c!==void 0&&c[s].root?.remove(c[s])),this.deletedItems[a]&&delete this.deletedItems[a]}else a=r.indexes[f]??0,o=e.OPERATION.ADD,this.$indexes.set(a,t),r.indexes[t]=a,r.indexes[f]=a+1;return this.$items.set(t,n),r.change(a,o),i&&n[s].setParent(this,r.root,a),this}get(e){return this.$items.get(e)}delete(e){if(!this.$items.has(e))return!1;let t=this[s].indexes[e];return this.deletedItems[t]=this[s].delete(t),this.$items.delete(e)}clear(){let t=this[s];t.discard(!0),t.indexes={},t.forEachChild((e,n)=>{t.root?.remove(e)}),this.$indexes.clear(),this.$items.clear(),t.operation(e.OPERATION.CLEAR)}has(e){return this.$items.has(e)}forEach(e){this.$items.forEach(e)}entries(){return this.$items.entries()}keys(){return this.$items.keys()}values(){return this.$items.values()}get size(){return this.$items.size}setIndex(e,t){this.$indexes.set(e,t)}getIndex(e){return this.$indexes.get(e)}[a](e){return this.$items.get(this.$indexes.get(e))}[o](e){let t=this.$indexes.get(e);this.$items.delete(t),this.$indexes.delete(e)}[l](){let e=this[s];for(let t in this.deletedItems){let n=parseInt(t),r=this.$indexes.get(n);delete e.indexes[r],this.$indexes.delete(n)}this.deletedItems={}}toJSON(){let e={};return this.forEach((t,n)=>{e[n]=typeof t.toJSON==`function`?t.toJSON():t}),e}clone(e){let t;return e?t=Object.assign(new nt,this):(t=new nt,this.forEach((e,n)=>{e[s]?t.set(n,e.clone()):t.set(n,e)})),t}}je(`map`,{constructor:nt});var rt,R;class it{static{this[rt]=Ue}static{this[R]=L}static[(rt=n,R=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.isChangeTreeVisible((e[a](t)??e.deletedItems[t])[s])}static is(e){return e.collection!==void 0}constructor(e){this.$items=new Map,this.$indexes=new Map,this.deletedItems={},this.$refId=0,this[s]=new Ve(this),this[s].indexes={},e&&e.forEach(e=>this.add(e)),Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0})}add(e){let t=this.$refId++;return e[s]!==void 0&&e[s].setParent(this,this[s].root,t),this[s].indexes[t]=t,this.$indexes.set(t,t),this.$items.set(t,e),this[s].change(t),t}at(e){let t=Array.from(this.$items.keys())[e];return this.$items.get(t)}entries(){return this.$items.entries()}delete(e){let t=this.$items.entries(),n,r;for(;(r=t.next())&&!r.done;)if(e===r.value[1]){n=r.value[0];break}return n!==void 0&&(this.deletedItems[n]=this[s].delete(n),this.$indexes.delete(n),this.$items.delete(n))}clear(){let t=this[s];t.discard(!0),t.indexes={},t.forEachChild((e,n)=>{t.root?.remove(e)}),this.$indexes.clear(),this.$items.clear(),t.operation(e.OPERATION.CLEAR)}has(e){return Array.from(this.$items.values()).some(t=>t===e)}forEach(e){this.$items.forEach((t,n,r)=>e(t,n,this))}values(){return this.$items.values()}get size(){return this.$items.size}[Symbol.iterator](){return this.$items.values()}setIndex(e,t){this.$indexes.set(e,t)}getIndex(e){return this.$indexes.get(e)}[a](e){return this.$items.get(this.$indexes.get(e))}[o](e){let t=this.$indexes.get(e);this.$items.delete(t),this.$indexes.delete(e)}[l](){this.deletedItems={}}toArray(){return Array.from(this.$items.values())}toJSON(){let e=[];return this.forEach((t,n)=>{e.push(typeof t.toJSON==`function`?t.toJSON():t)}),e}clone(e){let t;return e?t=Object.assign(new it,this):(t=new it,this.forEach(e=>{e[s]?t.add(e.clone()):t.add(e)})),t}}je(`collection`,{constructor:it});var at,ot;class st{static{this[at]=Ue}static{this[ot]=L}static[(at=n,ot=r,i)](e,t,n){return!n||typeof e[c]==`string`||n.visible.has((e[a](t)??e.deletedItems[t])[s])}static is(e){return e.set!==void 0}constructor(e){this.$items=new Map,this.$indexes=new Map,this.deletedItems={},this.$refId=0,this[s]=new Ve(this),this[s].indexes={},e&&e.forEach(e=>this.add(e)),Object.defineProperty(this,c,{value:void 0,enumerable:!1,writable:!0,configurable:!0})}add(t){if(this.has(t))return!1;let n=this.$refId++;t[s]!==void 0&&t[s].setParent(this,this[s].root,n);let r=this[s].indexes[n]?.op??e.OPERATION.ADD;return this[s].indexes[n]=n,this.$indexes.set(n,n),this.$items.set(n,t),this[s].change(n,r),n}entries(){return this.$items.entries()}delete(e){let t=this.$items.entries(),n,r;for(;(r=t.next())&&!r.done;)if(e===r.value[1]){n=r.value[0];break}return n!==void 0&&(this.deletedItems[n]=this[s].delete(n),this.$indexes.delete(n),this.$items.delete(n))}clear(){let t=this[s];t.discard(!0),t.indexes={},this.$indexes.clear(),this.$items.clear(),t.operation(e.OPERATION.CLEAR)}has(e){let t=this.$items.values(),n=!1,r;for(;(r=t.next())&&!r.done;)if(e===r.value){n=!0;break}return n}forEach(e){this.$items.forEach((t,n,r)=>e(t,n,this))}values(){return this.$items.values()}get size(){return this.$items.size}[Symbol.iterator](){return this.$items.values()}setIndex(e,t){this.$indexes.set(e,t)}getIndex(e){return this.$indexes.get(e)}[a](e){return this.$items.get(this.$indexes.get(e))}[o](e){let t=this.$indexes.get(e);this.$items.delete(t),this.$indexes.delete(e)}[l](){this.deletedItems={}}toArray(){return Array.from(this.$items.values())}toJSON(){let e=[];return this.forEach((t,n)=>{e.push(typeof t.toJSON==`function`?t.toJSON():t)}),e}clone(e){let t;return e?t=Object.assign(new st,this):(t=new st,this.forEach(e=>{e[s]?t.add(e.clone()):t.add(e)})),t}}je(`set`,{constructor:st});function ct(e){return Pe.register(e),e}function lt(e=-1){return function(t,n){let r=t.constructor,i=Object.getPrototypeOf(r)[Symbol.metadata],a=r[Symbol.metadata]??=Object.assign({},r[Symbol.metadata],i??Object.create(null));Le.setTag(a,n,e)}}function ut(e,t){return function(n,r){let i=n.constructor;if(!e)throw Error(`${i.name}: @type() reference provided for "${r}" is undefined. Make sure you don't have any circular dependencies.`);e=Fe(e),Pe.register(i);let a=Object.getPrototypeOf(i)[Symbol.metadata],o=Le.initialize(i),s=o[r];if(o[s]!==void 0){if(o[s].deprecated)return;if(o[s].type!==void 0)try{throw Error(`@colyseus/schema: Duplicate '${r}' definition on '${i.name}'.\nCheck @type() annotation`)}catch(e){let t=e.stack.split(`
`)[4].trim();throw Error(`${e.message} ${t}`)}}else s=o[f]??(a&&a[f])??-1,s++;if(t&&t.manual)Le.addField(o,s,r,e,{enumerable:!0,configurable:!0,writable:!0});else{let t=typeof Object.keys(e)[0]==`string`&&Me(Object.keys(e)[0]),n=t?Object.values(e)[0]:e;Le.addField(o,s,r,e,dt(`_${r}`,s,n,t))}}}function dt(n,r,i,a){return{get:function(){return this[n]},set:function(o){let l=this[n]??void 0;if(o!==l){if(o!=null){a?(a.constructor===$e&&!(o instanceof $e)&&(o=new $e(...o)),a.constructor===nt&&!(o instanceof nt)&&(o=new nt(o)),o[c]=i):typeof i==`string`?Je(o,i,this,n.substring(1)):Ye(o,i,this,n.substring(1));let u=this[s];l!==void 0&&l[s]?(u.root?.remove(l[s]),this.constructor[t](u,r,e.OPERATION.DELETE_AND_ADD)):this.constructor[t](u,r,e.OPERATION.ADD),o[s]?.setParent(this,u.root,r)}else l!==void 0&&this[s].delete(r);this[n]=o}},enumerable:!0,configurable:!0}}function ft(e=!0){return function(t,n){let r=t.constructor,i=Object.getPrototypeOf(r)[Symbol.metadata],a=r[Symbol.metadata]??=Object.assign({},r[Symbol.metadata],i??Object.create(null)),o=a[n];a[o].deprecated=!0,e&&(a[d]??={},a[d][n]={get:function(){throw Error(`${n} is deprecated.`)},set:function(e){},enumerable:!1,configurable:!0}),Object.defineProperty(a,o,{value:a[o],enumerable:!1,configurable:!0})}}function pt(e,t,n){for(let r in t)ut(t[r],n)(e.prototype,r);return e}function mt(e,t,n=yt){let r={},i={},a={},o={};for(let t in e){let n=e[t];typeof n==`object`?(n.view!==void 0&&(o[t]=typeof n.view==`boolean`?-1:n.view),r[t]=Fe(n),Object.prototype.hasOwnProperty.call(n,`default`)?a[t]=n.default:Array.isArray(n)||n.array!==void 0?a[t]=new $e:n.map===void 0?n.collection===void 0?n.set===void 0?n.type!==void 0&&yt.is(n.type)&&(!n.type.prototype.initialize||n.type.prototype.initialize.length===0)&&(a[t]=new n.type):a[t]=new st:a[t]=new it:a[t]=new nt):typeof n==`function`?yt.is(n)?((!n.prototype.initialize||n.prototype.initialize.length===0)&&(a[t]=new n),r[t]=Fe(n)):i[t]=n:r[t]=Fe(n)}let s=()=>{let e={};for(let t in a){let n=a[t];e[t]=n&&typeof n.clone==`function`?n.clone():n}return e},c=e=>{let t=Object.keys(r),n={};for(let r in e)t.includes(r)||(n[r]=e[r]);return n},l=Le.setFields(class extends n{constructor(...e){i.initialize&&typeof i.initialize==`function`?(super(Object.assign({},s(),c(e[0]||{}))),new.target===l&&i.initialize.apply(this,e)):super(Object.assign({},s(),e[0]||{}))}},r);l._getDefaultValues=s,Object.assign(l.prototype,i);for(let e in o)lt(o[e])(l.prototype,e);return t&&Object.defineProperty(l,"name",{value:t}),l.extends=(e,t)=>mt(e,t,l),l}function ht(e){return Array(e).fill(0).map((t,n)=>n===e-1?`└─ `:`   `).join(``)}function gt(t){let n=t[s].root,r={ops:{},refs:[]},i=n.changes.next;for(;i;){let t=i.changeTree;if(t===void 0){i=i.next;continue}let n=t.indexedOperations;r.refs.push(`refId#${t.refId}`);for(let t in n){let i=n[t],a=e.OPERATION[i];r.ops[a]||(r.ops[a]=0),r.ops[e.OPERATION[i]]++}i=i.next}return r}var _t,vt;class yt{static{this[_t]=F}static{this[vt]=I}static initialize(e){Object.defineProperty(e,s,{value:new Ve(e),enumerable:!1,writable:!0}),Object.defineProperties(e,e.constructor[Symbol.metadata]?.[d]||{})}static is(e){return typeof e[Symbol.metadata]==`object`}static[(_t=n,vt=r,t)](t,n,r=e.OPERATION.ADD){t.change(n,r)}static[i](e,t,n){let r=e.constructor[Symbol.metadata][t]?.tag;if(n===void 0)return r===void 0;if(r===void 0)return!0;if(r===-1)return n.isChangeTreeVisible(e[s]);{let t=n.tags?.get(e[s]);return t&&t.has(r)}}constructor(e){yt.initialize(this),e&&Object.assign(this,e)}assign(e){return Object.assign(this,e),this}setDirty(e,t){let n=this.constructor[Symbol.metadata];this[s].change(n[n[e]].index,t)}clone(){let e=Object.create(this.constructor.prototype);yt.initialize(e);let t=this.constructor[Symbol.metadata];for(let n in t){let r=t[n].name;e[r]=typeof this[r]==`object`&&typeof this[r]?.clone==`function`?this[r].clone():this[r]}return e}toJSON(){let e={},t=this.constructor[Symbol.metadata];for(let n in t){let r=t[n],i=r.name;!r.deprecated&&this[i]!==null&&this[i]!==void 0&&(e[i]=typeof this[i].toJSON==`function`?this[i].toJSON():this[i])}return e}discardAllChanges(){this[s].discardAll()}[a](e){let t=this.constructor[Symbol.metadata];return this[t[e].name]}[o](e){let t=this.constructor[Symbol.metadata];this[t[e].name]=void 0}static debugRefIds(e,t=!1,n=0,r,i=``){let a=t?` - ${JSON.stringify(e.toJSON())}`:``,o=e[s],c=r?r.root.refIds.get(e):o.refId,l=r?r.root:o.root,u=l?.refCount?.[c]>1?` [×${l.refCount[c]}]`:``,d=`${ht(n)}${i}${e.constructor.name} (refId: ${c})${u}${a}\n`;return o.forEachChild((i,a)=>{let o=a;typeof a==`number`&&e.$indexes&&(o=e.$indexes.get(a)??a);let s=e.forEach!==void 0&&o!==void 0?`["${o}"]: `:``;d+=this.debugRefIds(i.ref,t,n+1,r,s)}),d}static debugRefIdEncodingOrder(e,t=`allChanges`){let n=[],r=e[s].root[t].next;for(;r;)r.changeTree&&n.push(r.changeTree.refId),r=r.next;return n}static debugRefIdsFromDecoder(e){return this.debugRefIds(e.state,!1,0,e)}static debugChanges(t,n=!1){let r=t[s],i=n?r.allChanges:r.changes,a=n?`allChanges`:`changes`,o=`${t.constructor.name} (${r.refId}) -> .${a}:\n`;function c(t){t.operations.filter(e=>e).forEach(t=>{let i=r.indexedOperations[t];o+=`- [${t}]: ${e.OPERATION[i]} (${JSON.stringify(r.getValue(Number(t),n))})\n`})}return c(i),!n&&r.filteredChanges&&r.filteredChanges.operations.filter(e=>e).length>0&&(o+=`${t.constructor.name} (${r.refId}) -> .filteredChanges:\n`,c(r.filteredChanges)),n&&r.allFilteredChanges&&r.allFilteredChanges.operations.filter(e=>e).length>0&&(o+=`${t.constructor.name} (${r.refId}) -> .allFilteredChanges:\n`,c(r.allFilteredChanges)),o}static debugChangesDeep(t,n=`changes`){let r=``,i=t[s],a=i.root,o=new Map,c=[],l=0;for(let[e,r]of Object.entries(a[n])){let n=a.changeTrees[e];if(!n)continue;let u=!1,d=[],f=n.parent?.[s];if(n===i)u=!0;else for(;f!==void 0;){if(d.push(f),f.ref===t){u=!0;break}f=f.parent?.[s]}u&&(c.push(n.refId),l+=Object.keys(r).length,o.set(n,d.reverse()))}r+=`---
`,r+=`root refId: ${i.refId}\n`,r+=`Total instances: ${c.length} (refIds: ${c.join(`, `)})\n`,r+=`Total changes: ${l}\n`,r+=`---
`;let u=new WeakSet;for(let[t,n]of o.entries()){n.forEach((e,t)=>{u.has(e)||(r+=`${ht(t)}${e.ref.constructor.name} (refId: ${e.refId})\n`,u.add(e))});let i=t.indexedOperations,a=n.length,o=ht(a),s=a>0?`(${t.parentIndex}) `:``;r+=`${o}${s}${t.ref.constructor.name} (refId: ${t.refId}) - changes: ${Object.keys(i).length}\n`;for(let t in i){let n=i[t];r+=`${ht(a+1)}${e.OPERATION[n]}: ${t}\n`}}return`${r}`}}function bt(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}class xt{constructor(e){this.types=e,this.nextUniqueId=0,this.refCount={},this.changeTrees={},this.allChanges=Re(),this.allFilteredChanges=Re(),this.changes=Re(),this.filteredChanges=Re()}getNextUniqueId(){return this.nextUniqueId++}add(t){t.refId===void 0&&(t.refId=this.getNextUniqueId());let n=this.changeTrees[t.refId]===void 0;n&&(this.changeTrees[t.refId]=t);let r=this.refCount[t.refId];if(r===0){let n=t.allChanges.operations,r=n.length;for(;r--;)t.indexedOperations[n[r]]=e.OPERATION.ADD,ze(t.changes,r)}return this.refCount[t.refId]=(r||0)+1,n}remove(e){let t=this.refCount[e.refId]-1;return t<=0?(e.root=void 0,delete this.changeTrees[e.refId],this.removeChangeFromChangeSet(`allChanges`,e),this.removeChangeFromChangeSet(`changes`,e),e.filteredChanges&&(this.removeChangeFromChangeSet(`allFilteredChanges`,e),this.removeChangeFromChangeSet(`filteredChanges`,e)),this.refCount[e.refId]=0,e.forEachChild((t,n)=>{t.removeParent(e.ref)&&(t.parentChain===void 0||t.parentChain&&this.refCount[t.refId]>0?this.remove(t):t.parentChain&&this.moveNextToParent(t))})):(this.refCount[e.refId]=t,this.recursivelyMoveNextToParent(e)),t}recursivelyMoveNextToParent(e){this.moveNextToParent(e),e.forEachChild((e,t)=>this.recursivelyMoveNextToParent(e))}moveNextToParent(e){e.filteredChanges?(this.moveNextToParentInChangeTreeList(`filteredChanges`,e),this.moveNextToParentInChangeTreeList(`allFilteredChanges`,e)):(this.moveNextToParentInChangeTreeList(`changes`,e),this.moveNextToParentInChangeTreeList(`allChanges`,e))}moveNextToParentInChangeTreeList(e,t){let n=this[e],r=t[e].queueRootNode;if(!r)return;let i=t.parent;if(!i||!i[s])return;let a=i[s][e]?.queueRootNode;if(!a||a===r)return;let o=a.position;r.position>o||(r.prev?r.prev.next=r.next:n.next=r.next,r.next?r.next.prev=r.prev:n.tail=r.prev,r.prev=a,r.next=a.next,a.next?a.next.prev=r:n.tail=r,a.next=r,this.updatePositionsAfterMove(n,r,o+1))}enqueueChangeTree(e,t,n=e[t].queueRootNode){n||(e[t].queueRootNode=this.addToChangeTreeList(this[t],e))}addToChangeTreeList(e,t){let n={changeTree:t,next:void 0,prev:void 0,position:e.tail?e.tail.position+1:0};return e.next?(n.prev=e.tail,e.tail.next=n,e.tail=n):(e.next=n,e.tail=n),n}updatePositionsAfterRemoval(e,t){let n=e.next,r=0;for(;n;)r>=t&&(n.position=r),n=n.next,r++}updatePositionsAfterMove(e,t,n){let r=e.next,i=0;for(;r;)r.position=i,r=r.next,i++}removeChangeFromChangeSet(e,t){let n=this[e],r=t[e].queueRootNode;if(r&&r.changeTree===t){let i=r.position;return r.prev?r.prev.next=r.next:n.next=r.next,r.next?r.next.prev=r.prev:n.tail=r.prev,this.updatePositionsAfterRemoval(n,i),t[e].queueRootNode=void 0,!0}return!1}}class St{static{this.BUFFER_SIZE=typeof Buffer<`u`&&Buffer.poolSize||8192}constructor(e){this.sharedBuffer=Buffer.allocUnsafe(St.BUFFER_SIZE),this.context=Pe.cache(e.constructor),this.root=new xt(this.context),this.setState(e)}setState(e){this.state=e,this.state[s].setRoot(this.root)}encode(t={offset:0},r,a=this.sharedBuffer,o=`changes`,c=o===`allChanges`,l=t.offset){let u=r!==void 0,d=this.state[s],f=this.root[o];for(;f=f.next;){let s=f.changeTree;if(u){if(!r.isChangeTreeVisible(s)){r.invisible.add(s);continue}r.invisible.delete(s)}let p=s[o],m=s.ref,h=p.operations.length;if(h===0)continue;let g=m.constructor,_=g[n],v=g[i],y=g[Symbol.metadata];(u||t.offset>l||s!==d)&&(a[t.offset++]=255,M.number(a,s.refId,t));for(let n=0;n<h;n++){let i=p.operations[n];if(i<0){a[t.offset++]=Math.abs(i)&255;continue}let o=c?e.OPERATION.ADD:s.indexedOperations[i];i===void 0||o===void 0||v&&!v(m,i,r)||_(this,a,s,i,o,t,c,u,y)}}if(t.offset>a.byteLength){let e=Math.ceil(t.offset/(Buffer.poolSize??8192))*(Buffer.poolSize??8192);return console.warn(`@colyseus/schema buffer overflow. Encoded state is higher than default BUFFER_SIZE. Use the following to increase default BUFFER_SIZE:

    import { Encoder } from "@colyseus/schema";
    Encoder.BUFFER_SIZE = ${Math.round(e/1024)} * 1024; // ${Math.round(e/1024)} KB
`),a=Buffer.alloc(e,a),a===this.sharedBuffer&&(this.sharedBuffer=a),this.encode({offset:l},r,a,o,c)}return a.subarray(0,t.offset)}encodeAll(e={offset:0},t=this.sharedBuffer){return this.encode(e,void 0,t,`allChanges`,!0)}encodeAllView(e,t,n,r=this.sharedBuffer){let i=n.offset;return this.encode(n,e,r,`allFilteredChanges`,!0,i),Buffer.concat([r.subarray(0,t),r.subarray(i,n.offset)])}encodeView(t,r,i,o=this.sharedBuffer){let s=i.offset;for(let[r,s]of t.changes){let c=this.root.changeTrees[r];if(c===void 0){t.changes.delete(r);continue}let l=Object.keys(s);if(l.length===0)continue;let u=c.ref.constructor,d=u[n],f=u[Symbol.metadata];o[i.offset++]=255,M.number(o,c.refId,i);for(let t=0,n=l.length;t<n;t++){let n=Number(l[t]),r=c.ref[a](n)!==void 0&&s[n]||e.OPERATION.DELETE;d(this,o,c,n,r,i,!1,!0,f)}}return t.changes.clear(),this.encode(i,t,o,`filteredChanges`,!1,s),Buffer.concat([o.subarray(0,r),o.subarray(s,i.offset)])}discardChanges(){let e=this.root.changes.next;for(;e;)e.changeTree.endEncode(`changes`),e=e.next;for(this.root.changes=Re(),e=this.root.filteredChanges.next;e;)e.changeTree.endEncode(`filteredChanges`),e=e.next;this.root.filteredChanges=Re()}tryEncodeTypeId(e,t,n,r){let i=this.context.getTypeId(t),a=this.context.getTypeId(n);a===void 0?console.warn(`@colyseus/schema WARNING: Class "${n.name}" is not registered on TypeRegistry - Please either tag the class with @entity or define a @type() field.`):i!==a&&(e[r.offset++]=213,M.number(e,a,r))}get hasChanges(){return this.root.changes.next!==void 0||this.root.filteredChanges.next!==void 0}}function Ct(e,t){if(t===-1||t>=e.length)return!1;let n=e.length-1;for(let r=t;r<n;r++)e[r]=e[r+1];return e.length=n,!0}class wt extends Error{constructor(e){super(e),this.name=`DecodingWarning`}}class Tt{constructor(){this.refs=new Map,this.refIds=new WeakMap,this.refCount={},this.deletedRefs=new Set,this.callbacks={},this.nextUniqueId=0}getNextUniqueId(){return this.nextUniqueId++}addRef(e,t,n=!0){this.refs.set(e,t),this.refIds.set(t,e),n&&(this.refCount[e]=(this.refCount[e]||0)+1),this.deletedRefs.has(e)&&this.deletedRefs.delete(e)}removeRef(e){let t=this.refCount[e];if(t===void 0)try{throw new wt(`trying to remove refId that doesn't exist: `+e)}catch(e){console.warn(e)}else if(t===0)try{let t=this.refs.get(e);throw new wt(`trying to remove refId '${e}' with 0 refCount (${t.constructor.name}: ${JSON.stringify(t)})`)}catch(e){console.warn(e)}else(this.refCount[e]=t-1)<=0&&this.deletedRefs.add(e)}clearRefs(){this.refs.clear(),this.deletedRefs.clear(),this.callbacks={},this.refCount={}}garbageCollectDeletedRefs(){this.deletedRefs.forEach(e=>{if(this.refCount[e]>0)return;let t=this.refs.get(e);if(t.constructor[Symbol.metadata]!==void 0){let e=t.constructor[Symbol.metadata];for(let n in e){let r=e[n].name,i=typeof t[r]==`object`&&this.refIds.get(t[r]);i&&!this.deletedRefs.has(i)&&this.removeRef(i)}}else typeof t[c]==`function`&&Array.from(t.values()).forEach(e=>{let t=this.refIds.get(e);this.deletedRefs.has(t)||this.removeRef(t)});this.refs.delete(e),delete this.refCount[e],delete this.callbacks[e]}),this.deletedRefs.clear()}addCallback(t,n,r){if(t===void 0){let t=typeof n==`number`?e.OPERATION[n]:n;throw Error(`Can't addCallback on '${t}' (refId is undefined)`)}return this.callbacks[t]||(this.callbacks[t]={}),this.callbacks[t][n]||(this.callbacks[t][n]=[]),this.callbacks[t][n].push(r),()=>this.removeCallback(t,n,r)}removeCallback(e,t,n){let r=this.callbacks?.[e]?.[t]?.indexOf(n);r!==void 0&&r!==-1&&Ct(this.callbacks[e][t],r)}}class Et{constructor(e,t){this.currentRefId=0,this.setState(e),this.context=t||new Pe(e.constructor)}setState(e){this.state=e,this.root=new Tt,this.root.addRef(0,e)}decode(e,t={offset:0},n=this.state){let i=[],a=this.root,o=e.byteLength,s=n.constructor[r];for(this.currentRefId=0;t.offset<o;)if(e[t.offset]==255){t.offset++,n[u]?.();let i=Oe.number(e,t),c=a.refs.get(i);c?(n=c,s=n.constructor[r],this.currentRefId=i):(console.error(`"refId" not found: ${i}`,{previousRef:n,previousRefId:this.currentRefId}),console.warn(`Please report this issue to the developers.`),this.skipCurrentStructure(e,t,o))}else s(this,e,t,n,i)===-1&&(console.warn(`@colyseus/schema: definition mismatch`),this.skipCurrentStructure(e,t,o));return n[u]?.(),this.triggerChanges?.(i),a.garbageCollectDeletedRefs(),i}skipCurrentStructure(e,t,n){let r={offset:t.offset};for(;t.offset<n&&!(e[t.offset]===255&&(r.offset=t.offset+1,this.root.refs.has(Oe.number(e,r))));)t.offset++}getInstanceType(e,t,n){let r;if(e[t.offset]===213){t.offset++;let n=Oe.number(e,t);r=this.context.get(n)}return r||n}createInstanceOfType(e){return new e}removeChildRefs(t,n){let r=typeof t[c]!=`string`,i=this.root.refIds.get(t);t.forEach((a,o)=>{n.push({ref:t,refId:i,op:e.OPERATION.DELETE,field:o,value:void 0,previousValue:a}),r&&this.root.removeRef(this.root.refIds.get(a))})}}class z extends yt{}bt([ut(`string`)],z.prototype,`name`,void 0),bt([ut(`string`)],z.prototype,`type`,void 0),bt([ut(`number`)],z.prototype,`referencedType`,void 0);class Dt extends yt{constructor(){super(...arguments),this.fields=new $e}}bt([ut(`number`)],Dt.prototype,`id`,void 0),bt([ut(`number`)],Dt.prototype,`extendsId`,void 0),bt([ut([z])],Dt.prototype,`fields`,void 0);class Ot extends yt{constructor(){super(...arguments),this.types=new $e}static encode(e,t={offset:0}){let n=e.context,r=new Ot,i=new St(r),a=n.schemas.get(e.state.constructor);a>0&&(r.rootType=a);let o=new Set,s={},c=e=>{if(e.extendsId===void 0||o.has(e.extendsId)){o.add(e.id),r.types.push(e);let t=s[e.id];t!==void 0&&(delete s[e.id],t.forEach(e=>c(e)))}else s[e.extendsId]===void 0&&(s[e.extendsId]=[]),s[e.extendsId].push(e)};n.schemas.forEach((e,t)=>{let r=new Dt;r.id=Number(e);let i=Object.getPrototypeOf(t);i!==yt&&(r.extendsId=n.schemas.get(i));let a=t[Symbol.metadata];if(a!==i[Symbol.metadata])for(let e in a){let t=Number(e),i=a[t].name;if(!Object.prototype.hasOwnProperty.call(a,i))continue;let o=new z;o.name=i;let s,c=a[t];if(typeof c.type==`string`)s=c.type;else{let e;yt.is(c.type)?(s=`ref`,e=c.type):(s=Object.keys(c.type)[0],typeof c.type[s]==`string`?s+=`:`+c.type[s]:e=c.type[s]),o.referencedType=e?n.getTypeId(e):-1}o.type=s,r.fields.push(o)}c(r)});for(let e in s)s[e].forEach(e=>r.types.push(e));return i.encodeAll(t).slice(0,t.offset)}static decode(e,t){let n=new Ot;new Et(n).decode(e,t);let r=new Pe;n.types.forEach(e=>{let t=r.get(e.extendsId)??yt,n=class extends t{};Pe.register(n),r.add(n,e.id)},{});let i=(e,t,n)=>{t.fields.forEach((t,i)=>{let a=n+i;if(t.referencedType!==void 0){let n=t.type,i=r.get(t.referencedType);if(!i){let e=t.type.split(`:`);n=e[0],i=e[1]}n===`ref`?Le.addField(e,a,t.name,i):Le.addField(e,a,t.name,{[n]:i})}else Le.addField(e,a,t.name,t.type)})};n.types.forEach(e=>{let t=r.get(e.id),a=Le.initialize(t),o=[],s=e;do o.push(s),s=n.types.find(e=>e.id===s.extendsId);while(s);let c=0;o.reverse().forEach(e=>{i(a,e,c),c+=e.fields.length})});let a=new(r.get(n.rootType||0));return new Et(a,r)}}bt([ut([Dt])],Ot.prototype,`types`,void 0),bt([ut(`number`)],Ot.prototype,`rootType`,void 0);function kt(t){let n=t.root,r=n.callbacks,i=new WeakMap,a;t.triggerChanges=function(t){let i=new Set;for(let a=0,o=t.length;a<o;a++){let o=t[a],s=o.refId,c=o.ref,l=r[s];if(l){if((o.op&e.OPERATION.DELETE)===e.OPERATION.DELETE&&o.previousValue instanceof yt){let t=r[n.refIds.get(o.previousValue)]?.[e.OPERATION.DELETE];for(let e=t?.length-1;e>=0;e--)t[e]()}if(c instanceof yt){if(!i.has(s)){let t=l?.[e.OPERATION.REPLACE];for(let e=t?.length-1;e>=0;e--)t[e]()}if(l.hasOwnProperty(o.field)){let e=l[o.field];for(let t=e?.length-1;t>=0;t--)e[t](o.value,o.previousValue)}}else{if((o.op&e.OPERATION.DELETE)===e.OPERATION.DELETE){if(o.previousValue!==void 0){let t=l[e.OPERATION.DELETE];for(let e=t?.length-1;e>=0;e--)t[e](o.previousValue,o.dynamicIndex??o.field)}if((o.op&e.OPERATION.ADD)===e.OPERATION.ADD){let t=l[e.OPERATION.ADD];for(let e=t?.length-1;e>=0;e--)t[e](o.value,o.dynamicIndex??o.field)}}else if((o.op&e.OPERATION.ADD)===e.OPERATION.ADD&&o.previousValue!==o.value){let t=l[e.OPERATION.ADD];for(let e=t?.length-1;e>=0;e--)t[e](o.value,o.dynamicIndex??o.field)}if(o.value!==o.previousValue&&(o.value!==void 0||o.previousValue!==void 0)){let t=l[e.OPERATION.REPLACE];for(let e=t?.length-1;e>=0;e--)t[e](o.value,o.dynamicIndex??o.field)}}i.add(s)}}};function o(t,r){let c=r.instance?.constructor[Symbol.metadata]||t,l=r.instance&&typeof r.instance.forEach==`function`||t&&t[Symbol.metadata]===void 0;if(c&&!l){let t=function(e,t,o,s){return s&&r.instance[t]!==void 0&&!i.has(a)&&o(r.instance[t],void 0),n.addCallback(n.refIds.get(e),t,o)};return new Proxy({listen:function(e,n,o=!0){if(r.instance)return t(r.instance,e,n,o);{let s=()=>{};return r.onInstanceAvailable((r,c)=>{s=t(r,e,n,o&&c&&!i.has(a))}),()=>s()}},onChange:function(t){return n.addCallback(n.refIds.get(r.instance),e.OPERATION.REPLACE,t)},bindTo:function(t,i){return i||=Object.keys(c).map(e=>c[e].name),n.addCallback(n.refIds.get(r.instance),e.OPERATION.REPLACE,()=>{i.forEach(e=>t[e]=r.instance[e])})}},{get(e,t){let i=c[c[t]];if(i){let e=r.instance?.[t];return o(i.type,{instance:n.refIds.get(e)&&e,parentInstance:r.instance,onInstanceAvailable:(i=>{let a=s(r.instance).listen(t,(e,t)=>{i(e,!1),a?.()},!1);n.refIds.get(e)!==void 0&&i(e,!0)})})}return e[t]},has(e,t){return c[t]!==void 0},set(e,t,n){throw Error(`not allowed`)},deleteProperty(e,t){throw Error(`not allowed`)}})}{let t=function(t,r,o){return o&&t.forEach((e,t)=>r(e,t)),n.addCallback(n.refIds.get(t),e.OPERATION.ADD,(e,t)=>{i.set(r,!0),a=r,r(e,t),i.delete(r),a=void 0})},o=function(t,r){return n.addCallback(n.refIds.get(t),e.OPERATION.DELETE,r)},s=function(t,r){return n.addCallback(n.refIds.get(t),e.OPERATION.REPLACE,r)};return new Proxy({onAdd:function(e,n=!0){if(r.instance)return t(r.instance,e,n&&!i.has(a));if(r.onInstanceAvailable){let o=()=>{};return r.onInstanceAvailable((r,s)=>{o=t(r,e,n&&s&&!i.has(a))}),()=>o()}},onRemove:function(e){if(r.instance)return o(r.instance,e);if(r.onInstanceAvailable){let t=()=>{};return r.onInstanceAvailable(n=>{t=o(n,e)}),()=>t()}},onChange:function(e){if(r.instance)return s(r.instance,e);if(r.onInstanceAvailable){let t=()=>{};return r.onInstanceAvailable(n=>{t=s(n,e)}),()=>t()}}},{get(e,t){if(!e[t])throw Error(`Can't access '${t}' through callback proxy. access the instance directly.`);return e[t]},has(e,t){return e[t]!==void 0},set(e,t,n){throw Error(`not allowed`)},deleteProperty(e,t){throw Error(`not allowed`)}})}}function s(e){return o(void 0,{instance:e})}return s}function At(e,t){e.triggerChanges=t}class jt{constructor(e=!1){this.iterable=e,this.visible=new WeakSet,this.invisible=new WeakSet,this.changes=new Map,e&&(this.items=[])}add(t,n=-1,r=!0){let i=t?.[s],a=i.parent;if(!i)return console.warn(`StateView#add(), invalid object:`,t),!1;if(!a&&i.refId!==0)throw Error(`Cannot add a detached instance to the StateView. Make sure to assign the "${i.ref.constructor.name}" instance to the state before calling view.add()`);let o=t.constructor[Symbol.metadata];this.visible.add(i),this.iterable&&r&&this.items.push(t),r&&a&&this.addParentOf(i,n);let c=this.changes.get(i.refId);c===void 0&&(c={},this.changes.set(i.refId,c));let l=!1;if(i.forEachChild((e,t)=>{o&&o[t].tag!==void 0&&o[t].tag!==n||this.add(e.ref,n,!1)&&(l=!0)}),n!==-1){this.tags||=new WeakMap;let t;this.tags.has(i)?t=this.tags.get(i):(t=new Set,this.tags.set(i,t)),t.add(n),o?.[h]?.[n]?.forEach(t=>{i.getChange(t)!==e.OPERATION.DELETE&&(c[t]=e.OPERATION.ADD)})}else if(!i.isNew||l){let t=i.filteredChanges===void 0?i.allChanges:i.allFilteredChanges,r=this.invisible.has(i);for(let a=0,s=t.operations.length;a<s;a++){let s=t.operations[a];if(s===void 0)continue;let u=i.indexedOperations[s]??e.OPERATION.ADD,d=o?.[s].tag;u!==e.OPERATION.DELETE&&(r||d===void 0||d===n)&&(c[s]=u,l=!0)}}return l}addParentOf(t,n){let r=t.parent[s],i=t.parentIndex;if(!this.visible.has(r)){this.visible.add(r);let e=r.parent?.[s];e&&e.filteredChanges!==void 0&&this.addParentOf(r,n)}if(r.getChange(i)!==e.OPERATION.DELETE){let t=this.changes.get(r.refId);t===void 0&&(t={},this.changes.set(r.refId,t)),this.tags||=new WeakMap;let a;this.tags.has(r)?a=this.tags.get(r):(a=new Set,this.tags.set(r,a)),a.add(n),t[i]=e.OPERATION.ADD}}remove(t,n=-1,r=!1){let i=t[s];if(!i)return console.warn(`StateView#remove(), invalid object:`,t),this;this.visible.delete(i),this.iterable&&!r&&Ct(this.items,this.items.indexOf(t));let a=i.ref.constructor[Symbol.metadata],o=this.changes.get(i.refId);if(o===void 0&&(o={},this.changes.set(i.refId,o)),n===-1){let t=i.parent;if(t&&!Le.isValidInstance(t)&&i.isFiltered){let n=t[s],r=this.changes.get(n.refId);r===void 0?(r={},this.changes.set(n.refId,r)):r[i.parentIndex]===e.OPERATION.ADD&&this.changes.delete(i.refId),r[i.parentIndex]=e.OPERATION.DELETE,this._recursiveDeleteVisibleChangeTree(i)}else a?.[m]?.forEach(t=>o[t]=e.OPERATION.DELETE)}else a?.[h][n].forEach(t=>o[t]=e.OPERATION.DELETE);if(this.tags&&this.tags.has(i)){let e=this.tags.get(i);n===void 0?this.tags.delete(i):(e.delete(n),e.size===0&&this.tags.delete(i))}return this}has(e){return this.visible.has(e[s])}hasTag(e,t=-1){return(this.tags?.get(e[s]))?.has(t)??!1}clear(){if(!this.iterable)throw Error(`StateView#clear() is only available for iterable StateView's. Use StateView(iterable: true) constructor.`);for(let e=0,t=this.items.length;e<t;e++)this.remove(this.items[e],-1,!0);this.items.length=0}isChangeTreeVisible(e){let t=this.visible.has(e);return!t&&e.isVisibilitySharedWithParent&&this.visible.has(e.parent[s])&&(this.visible.add(e),t=!0),t}_recursiveDeleteVisibleChangeTree(e){e.forEachChild(e=>{this.visible.delete(e),this._recursiveDeleteVisibleChangeTree(e)})}}je(`map`,{constructor:nt}),je(`array`,{constructor:$e}),je(`set`,{constructor:st}),je(`collection`,{constructor:it}),e.$changes=s,e.$childType=c,e.$decoder=r,e.$deleteByIndex=o,e.$encoder=n,e.$filter=i,e.$getByIndex=a,e.$track=t,e.ArraySchema=$e,e.ChangeTree=Ve,e.CollectionSchema=it,e.Decoder=Et,e.Encoder=St,e.MapSchema=nt,e.Metadata=Le,e.Reflection=Ot,e.ReflectionField=z,e.ReflectionType=Dt,e.Schema=yt,e.SetSchema=st,e.StateView=jt,e.TypeContext=Pe,e.decode=Oe,e.decodeKeyValueOperation=L,e.decodeSchemaOperation=I,e.defineCustomTypes=Ne,e.defineTypes=pt,e.deprecated=ft,e.dumpChanges=gt,e.encode=M,e.encodeArray=We,e.encodeKeyValueOperation=Ue,e.encodeSchemaOperation=F,e.entity=ct,e.getDecoderStateCallbacks=kt,e.getRawChangesCallback=At,e.registerType=je,e.schema=mt,e.type=ut,e.view=lt}))})),zu=r((t=>{var n=(Iu(),e(Ql)),r=Ru();t.H3TransportTransport=class{constructor(e){this.events=e,this.isOpen=!1,this.lengthPrefixBuffer=new Uint8Array(9)}connect(e,t={}){let n=t.fingerprint&&{serverCertificateHashes:[{algorithm:`sha-256`,value:new Uint8Array(t.fingerprint).buffer}]}||void 0;this.wt=new WebTransport(e,n),this.wt.ready.then(e=>{console.log(`WebTransport ready!`,e),this.isOpen=!0,this.unreliableReader=this.wt.datagrams.readable.getReader(),this.unreliableWriter=this.wt.datagrams.writable.getWriter(),this.wt.incomingBidirectionalStreams.getReader().read().then(e=>{this.reader=e.value.readable.getReader(),this.writer=e.value.writable.getWriter(),this.sendSeatReservation(t.room.roomId,t.sessionId,t.reconnectionToken),this.readIncomingData(),this.readIncomingUnreliableData()}).catch(e=>{console.error(`failed to read incoming stream`,e),console.error(`TODO: close the connection`)})}).catch(e=>{console.log(`WebTransport not ready!`,e),this._close()}),this.wt.closed.then(e=>{console.log(`WebTransport closed w/ success`,e),this.events.onclose({code:e.closeCode,reason:e.reason})}).catch(e=>{console.log(`WebTransport closed w/ error`,e),this.events.onerror(e),this.events.onclose({code:e.closeCode,reason:e.reason})}).finally(()=>{this._close()})}send(e){let t=r.encode.number(this.lengthPrefixBuffer,e.length,{offset:0}),n=new Uint8Array(t+e.length);n.set(this.lengthPrefixBuffer.subarray(0,t),0),n.set(e,t),this.writer.write(n)}sendUnreliable(e){let t=r.encode.number(this.lengthPrefixBuffer,e.length,{offset:0}),n=new Uint8Array(t+e.length);n.set(this.lengthPrefixBuffer.subarray(0,t),0),n.set(e,t),this.unreliableWriter.write(n)}close(e,t){try{this.wt.close({closeCode:e,reason:t})}catch(e){console.error(e)}}readIncomingData(){return n.__awaiter(this,void 0,void 0,function*(){let e;for(;this.isOpen;){try{e=yield this.reader.read();let t=e.value,n={offset:0};do{let e=r.decode.number(t,n);this.events.onmessage({data:t.subarray(n.offset,n.offset+e)}),n.offset+=e}while(n.offset<t.length)}catch(e){e.message.indexOf(`session is closed`)===-1&&console.error(`H3Transport: failed to read incoming data`,e);break}if(e.done)break}})}readIncomingUnreliableData(){return n.__awaiter(this,void 0,void 0,function*(){let e;for(;this.isOpen;){try{e=yield this.unreliableReader.read();let t=e.value,n={offset:0};do{let e=r.decode.number(t,n);this.events.onmessage({data:t.subarray(n.offset,n.offset+e)}),n.offset+=e}while(n.offset<t.length)}catch(e){e.message.indexOf(`session is closed`)===-1&&console.error(`H3Transport: failed to read incoming data`,e);break}if(e.done)break}})}sendSeatReservation(e,t,n){let i={offset:0},a=[];r.encode.string(a,e,i),r.encode.string(a,t,i),n&&r.encode.string(a,n,i),this.writer.write(new Uint8Array(a).buffer)}_close(){this.isOpen=!1}}})),Bu=r(((e,t)=>{t.exports=function(){throw Error(`ws does not work in the browser. Browser clients must use the native WebSocket object`)}})),Vu=r((e=>{var t=Bu(),n=globalThis.WebSocket||t;e.WebSocketTransport=class{constructor(e){this.events=e}send(e){this.ws.send(e)}sendUnreliable(e){console.warn(`colyseus.js: The WebSocket transport does not support unreliable messages`)}connect(e,t){try{this.ws=new n(e,{headers:t,protocols:this.protocols})}catch{this.ws=new n(e,this.protocols)}this.ws.binaryType=`arraybuffer`,this.ws.onopen=this.events.onopen,this.ws.onmessage=this.events.onmessage,this.ws.onclose=this.events.onclose,this.ws.onerror=this.events.onerror}close(e,t){this.ws.close(e,t)}get isOpen(){return this.ws.readyState===n.OPEN}}})),Hu=r((e=>{var t=zu(),n=Vu();e.Connection=class{constructor(e){switch(this.events={},e){case`h3`:this.transport=new t.H3TransportTransport(this.events);break;default:this.transport=new n.WebSocketTransport(this.events)}}connect(e,t){this.transport.connect.call(this.transport,e,t)}send(e){this.transport.send(e)}sendUnreliable(e){this.transport.sendUnreliable(e)}close(e,t){this.transport.close(e,t)}get isOpen(){return this.transport.isOpen}}})),Uu=r((e=>{e.Protocol=void 0,(function(e){e[e.HANDSHAKE=9]=`HANDSHAKE`,e[e.JOIN_ROOM=10]=`JOIN_ROOM`,e[e.ERROR=11]=`ERROR`,e[e.LEAVE_ROOM=12]=`LEAVE_ROOM`,e[e.ROOM_DATA=13]=`ROOM_DATA`,e[e.ROOM_STATE=14]=`ROOM_STATE`,e[e.ROOM_STATE_PATCH=15]=`ROOM_STATE_PATCH`,e[e.ROOM_DATA_SCHEMA=16]=`ROOM_DATA_SCHEMA`,e[e.ROOM_DATA_BYTES=17]=`ROOM_DATA_BYTES`})(e.Protocol||={}),e.ErrorCode=void 0,(function(e){e[e.MATCHMAKE_NO_HANDLER=4210]=`MATCHMAKE_NO_HANDLER`,e[e.MATCHMAKE_INVALID_CRITERIA=4211]=`MATCHMAKE_INVALID_CRITERIA`,e[e.MATCHMAKE_INVALID_ROOM_ID=4212]=`MATCHMAKE_INVALID_ROOM_ID`,e[e.MATCHMAKE_UNHANDLED=4213]=`MATCHMAKE_UNHANDLED`,e[e.MATCHMAKE_EXPIRED=4214]=`MATCHMAKE_EXPIRED`,e[e.AUTH_FAILED=4215]=`AUTH_FAILED`,e[e.APPLICATION_ERROR=4216]=`APPLICATION_ERROR`})(e.ErrorCode||={})})),Wu=r((e=>{var t={};function n(e,n){t[e]=n}function r(e){let n=t[e];if(!n)throw Error(`missing serializer: `+e);return n}e.getSerializer=r,e.registerSerializer=n})),Gu=r((e=>{e.createNanoEvents=()=>({emit(e,...t){let n=this.events[e]||[];for(let e=0,r=n.length;e<r;e++)n[e](...t)},events:{},on(e,t){var n;return(n=this.events[e])!=null&&n.push(t)||(this.events[e]=[t]),()=>{this.events[e]=this.events[e]?.filter(e=>t!==e)}}})})),Ku=r((e=>{var t=class{constructor(){this.handlers=[]}register(e,t=!1){return this.handlers.push(e),this}invoke(...e){this.handlers.forEach(t=>t.apply(this,e))}invokeAsync(...e){return Promise.all(this.handlers.map(t=>t.apply(this,e)))}remove(e){let t=this.handlers.indexOf(e);this.handlers[t]=this.handlers[this.handlers.length-1],this.handlers.pop()}clear(){this.handlers=[]}};function n(){let e=new t;function n(t){return e.register(t,this===null)}return n.once=t=>{let n=function(...r){t.apply(this,r),e.remove(n)};e.register(n)},n.remove=t=>e.remove(t),n.invoke=(...t)=>e.invoke(...t),n.invokeAsync=(...t)=>e.invokeAsync(...t),n.clear=()=>e.clear(),n}e.EventEmitter=t,e.createSignal=n})),qu=r((e=>{var t=Ru();function n(e){try{return t.getDecoderStateCallbacks(e.serializer.decoder)}catch{return}}e.SchemaSerializer=class{setState(e,t){this.decoder.decode(e,t)}getState(){return this.state}patch(e,t){return this.decoder.decode(e,t)}teardown(){this.decoder.root.clearRefs()}handshake(e,n){this.state?(t.Reflection.decode(e,n),this.decoder=new t.Decoder(this.state)):(this.decoder=t.Reflection.decode(e,n),this.state=this.decoder.state)}},e.getStateCallbacks=n}));function Ju(e){try{if(!vd.trusted&&!Ad){let e=yd.sharedLength||0;e<yd.length&&(yd.length=e)}let t;if(vd.randomAccessStructure&&K[q]<64&&K[q]>=32&&Md?(t=Md(K,q,md,vd),K=null,!(e&&e.lazy)&&t&&(t=t.toJSON()),q=md):t=Xu(),Cd&&=(q=Cd.postBundlePosition,null),Ad&&(yd.restoreStructures=null),q==md)yd&&yd.restoreStructures&&Yu(),yd=null,K=null,wd&&=null;else if(q>md)throw Error(`Unexpected end of MessagePack data`);else if(!Ad){let e;try{e=JSON.stringify(t,(e,t)=>typeof t==`bigint`?`${t}n`:t).slice(0,100)}catch(t){e=`(JSON view not available `+t+`)`}throw Error(`Data read, but end of buffer not reached `+e)}return t}catch(e){throw yd&&yd.restoreStructures&&Yu(),ud(),(e instanceof RangeError||e.message.startsWith(`Unexpected end of buffer`)||q>md)&&(e.incomplete=!0),e}}function Yu(){for(let e in yd.restoreStructures)yd[e]=yd.restoreStructures[e];yd.restoreStructures=null}function Xu(){let e=K[q++];if(e<160){if(e<128){if(e<64)return e;{let t=yd[e&63]||vd.getStructures&&Qu()[e&63];return t?(t.read||=Zu(t,e&63),t.read()):e}}if(e<144){if(e-=128,vd.mapsAsObjects){let t={};for(let n=0;n<e;n++){let e=sd();e===`__proto__`&&(e=`__proto_`),t[e]=Xu()}return t}{let t=new Map;for(let n=0;n<e;n++)t.set(Xu(),Xu());return t}}{e-=144;let t=Array(e);for(let n=0;n<e;n++)t[n]=Xu();return vd.freezeData?Object.freeze(t):t}}if(e<192){let t=e-160;if(Sd>=q)return bd.slice(q-xd,(q+=t)-xd);if(Sd==0&&md<140){let e=t<16?rd(t):nd(t);if(e!=null)return e}return Ld(t)}{let t;switch(e){case 192:return null;case 193:return Cd?(t=Xu(),t>0?Cd[1].slice(Cd.position1,Cd.position1+=t):Cd[0].slice(Cd.position0,Cd.position0-=t)):kd;case 194:return!1;case 195:return!0;case 196:if(t=K[q++],t===void 0)throw Error(`Unexpected end of buffer`);return ad(t);case 197:return t=Ed.getUint16(q),q+=2,ad(t);case 198:return t=Ed.getUint32(q),q+=4,ad(t);case 199:return od(K[q++]);case 200:return t=Ed.getUint16(q),q+=2,od(t);case 201:return t=Ed.getUint32(q),q+=4,od(t);case 202:if(t=Ed.getFloat32(q),vd.useFloat32>2){let e=Yd[(K[q]&127)<<1|K[q+1]>>7];return q+=4,(e*t+(t>0?.5:-.5)|0)/e}return q+=4,t;case 203:return t=Ed.getFloat64(q),q+=8,t;case 204:return K[q++];case 205:return t=Ed.getUint16(q),q+=2,t;case 206:return t=Ed.getUint32(q),q+=4,t;case 207:return vd.int64AsType===`number`?(t=Ed.getUint32(q)*4294967296,t+=Ed.getUint32(q+4)):vd.int64AsType===`string`?t=Ed.getBigUint64(q).toString():vd.int64AsType===`auto`?(t=Ed.getBigUint64(q),t<=BigInt(2)<<BigInt(52)&&(t=Number(t))):t=Ed.getBigUint64(q),q+=8,t;case 208:return Ed.getInt8(q++);case 209:return t=Ed.getInt16(q),q+=2,t;case 210:return t=Ed.getInt32(q),q+=4,t;case 211:return vd.int64AsType===`number`?(t=Ed.getInt32(q)*4294967296,t+=Ed.getUint32(q+4)):vd.int64AsType===`string`?t=Ed.getBigInt64(q).toString():vd.int64AsType===`auto`?(t=Ed.getBigInt64(q),t>=BigInt(-2)<<BigInt(52)&&t<=BigInt(2)<<BigInt(52)&&(t=Number(t))):t=Ed.getBigInt64(q),q+=8,t;case 212:if(t=K[q++],t==114)return Wd(K[q++]&63);{let e=Td[t];if(e)return e.read?(q++,e.read(Xu())):e.noBuffer?(q++,e()):e(K.subarray(q,++q));throw Error(`Unknown extension `+t)}case 213:return t=K[q],t==114?(q++,Wd(K[q++]&63,K[q++])):od(2);case 214:return od(4);case 215:return od(8);case 216:return od(16);case 217:return t=K[q++],Sd>=q?bd.slice(q-xd,(q+=t)-xd):Rd(t);case 218:return t=Ed.getUint16(q),q+=2,Sd>=q?bd.slice(q-xd,(q+=t)-xd):zd(t);case 219:return t=Ed.getUint32(q),q+=4,Sd>=q?bd.slice(q-xd,(q+=t)-xd):Bd(t);case 220:return t=Ed.getUint16(q),q+=2,ed(t);case 221:return t=Ed.getUint32(q),q+=4,ed(t);case 222:return t=Ed.getUint16(q),q+=2,td(t);case 223:return t=Ed.getUint32(q),q+=4,td(t);default:if(e>=224)return e-256;if(e===void 0){let e=Error(`Unexpected end of MessagePack data`);throw e.incomplete=!0,e}throw Error(`Unknown MessagePack token `+e)}}}function Zu(e,t){function n(){if(n.count++>jd){let n=e.read=Function(`r`,`return function(){return `+(vd.freezeData?`Object.freeze`:``)+`({`+e.map(e=>e===`__proto__`?`__proto_:r()`:Fd.test(e)?e+`:r()`:`[`+JSON.stringify(e)+`]:r()`).join(`,`)+`})}`)(Xu);return e.highByte===0&&(e.read=Id(t,e.read)),n()}let r={};for(let t=0,n=e.length;t<n;t++){let n=e[t];n===`__proto__`&&(n=`__proto_`),r[n]=Xu()}return vd.freezeData?Object.freeze(r):r}return n.count=0,e.highByte===0?Id(t,n):n}function Qu(){let e=ld(()=>(K=null,vd.getStructures()));return yd=vd._mergeStructures(e,yd)}function $u(e){let t;if(e<16&&(t=rd(e)))return t;if(e>64&&pd)return pd.decode(K.subarray(q,q+=e));let n=q+e,r=[];for(t=``;q<n;){let e=K[q++];if(!(e&128))r.push(e);else if((e&224)==192){let t=K[q++]&63;r.push((e&31)<<6|t)}else if((e&240)==224){let t=K[q++]&63,n=K[q++]&63;r.push((e&31)<<12|t<<6|n)}else if((e&248)==240){let t=K[q++]&63,n=K[q++]&63,i=K[q++]&63,a=(e&7)<<18|t<<12|n<<6|i;a>65535&&(a-=65536,r.push(a>>>10&1023|55296),a=56320|a&1023),r.push(a)}else r.push(e);r.length>=4096&&(t+=Hd.apply(String,r),r.length=0)}return r.length>0&&(t+=Hd.apply(String,r)),t}function ed(e){let t=Array(e);for(let n=0;n<e;n++)t[n]=Xu();return vd.freezeData?Object.freeze(t):t}function td(e){if(vd.mapsAsObjects){let t={};for(let n=0;n<e;n++){let e=sd();e===`__proto__`&&(e=`__proto_`),t[e]=Xu()}return t}{let t=new Map;for(let n=0;n<e;n++)t.set(Xu(),Xu());return t}}function nd(e){let t=q,n=Array(e);for(let r=0;r<e;r++){let e=K[q++];if((e&128)>0){q=t;return}n[r]=e}return Hd.apply(String,n)}function rd(e){if(e<4){if(e<2){if(e===0)return``;{let e=K[q++];if((e&128)>1){--q;return}return Hd(e)}}{let t=K[q++],n=K[q++];if((t&128)>0||(n&128)>0){q-=2;return}if(e<3)return Hd(t,n);let r=K[q++];if((r&128)>0){q-=3;return}return Hd(t,n,r)}}{let t=K[q++],n=K[q++],r=K[q++],i=K[q++];if((t&128)>0||(n&128)>0||(r&128)>0||(i&128)>0){q-=4;return}if(e<6){if(e===4)return Hd(t,n,r,i);{let e=K[q++];if((e&128)>0){q-=5;return}return Hd(t,n,r,i,e)}}if(e<8){let a=K[q++],o=K[q++];if((a&128)>0||(o&128)>0){q-=6;return}if(e<7)return Hd(t,n,r,i,a,o);let s=K[q++];if((s&128)>0){q-=7;return}return Hd(t,n,r,i,a,o,s)}{let a=K[q++],o=K[q++],s=K[q++],c=K[q++];if((a&128)>0||(o&128)>0||(s&128)>0||(c&128)>0){q-=8;return}if(e<10){if(e===8)return Hd(t,n,r,i,a,o,s,c);{let e=K[q++];if((e&128)>0){q-=9;return}return Hd(t,n,r,i,a,o,s,c,e)}}if(e<12){let l=K[q++],u=K[q++];if((l&128)>0||(u&128)>0){q-=10;return}if(e<11)return Hd(t,n,r,i,a,o,s,c,l,u);let d=K[q++];if((d&128)>0){q-=11;return}return Hd(t,n,r,i,a,o,s,c,l,u,d)}{let l=K[q++],u=K[q++],d=K[q++],f=K[q++];if((l&128)>0||(u&128)>0||(d&128)>0||(f&128)>0){q-=12;return}if(e<14){if(e===12)return Hd(t,n,r,i,a,o,s,c,l,u,d,f);{let e=K[q++];if((e&128)>0){q-=13;return}return Hd(t,n,r,i,a,o,s,c,l,u,d,f,e)}}{let p=K[q++],m=K[q++];if((p&128)>0||(m&128)>0){q-=14;return}if(e<15)return Hd(t,n,r,i,a,o,s,c,l,u,d,f,p,m);let h=K[q++];if((h&128)>0){q-=15;return}return Hd(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}}}}}function id(){let e=K[q++],t;if(e<192)t=e-160;else switch(e){case 217:t=K[q++];break;case 218:t=Ed.getUint16(q),q+=2;break;case 219:t=Ed.getUint32(q),q+=4;break;default:throw Error(`Expected string`)}return $u(t)}function ad(e){return vd.copyBuffers?Uint8Array.prototype.slice.call(K,q,q+=e):K.subarray(q,q+=e)}function od(e){let t=K[q++];if(Td[t]){let n;return Td[t](K.subarray(q,n=q+=e),e=>{q=e;try{return Xu()}finally{q=n}})}throw Error(`Unknown extension type `+t)}function sd(){let e=K[q++];if(e>=160&&e<192){if(e-=160,Sd>=q)return bd.slice(q-xd,(q+=e)-xd);if(!(Sd==0&&md<180))return Ld(e)}else return q--,cd(Xu());let t=(e<<5^(e>1?Ed.getUint16(q):e>0?K[q]:0))&4095,n=Ud[t],r=q,i=q+e-3,a,o=0;if(n&&n.bytes==e){for(;r<i;){if(a=Ed.getUint32(r),a!=n[o++]){r=1879048192;break}r+=4}for(i+=3;r<i;)if(a=K[r++],a!=n[o++]){r=1879048192;break}if(r===i)return q=r,n.string;i-=3,r=q}for(n=[],Ud[t]=n,n.bytes=e;r<i;)a=Ed.getUint32(r),n.push(a),r+=4;for(i+=3;r<i;)a=K[r++],n.push(a);let s=e<16?rd(e):nd(e);return s==null?n.string=Ld(e):n.string=s}function cd(e){if(typeof e==`string`)return e;if(typeof e==`number`||typeof e==`boolean`||typeof e==`bigint`)return e.toString();if(e==null)return e+``;if(vd.allowArraysInMapKeys&&Array.isArray(e)&&e.flat().every(e=>[`string`,`number`,`boolean`,`bigint`].includes(typeof e)))return e.flat().toString();throw Error(`Invalid property type for record: ${typeof e}`)}function ld(e){Nd&&Nd();let t=md,n=q,r=_d,i=xd,a=Sd,o=bd,s=gd,c=wd,l=Cd,u=new Uint8Array(K.slice(0,md)),d=yd,f=yd.slice(0,yd.length),p=vd,m=Ad,h=e();return md=t,q=n,_d=r,xd=i,Sd=a,bd=o,gd=s,wd=c,Cd=l,K=u,Ad=m,yd=d,yd.splice(0,yd.length,...f),vd=p,Ed=new DataView(K.buffer,K.byteOffset,K.byteLength),h}function ud(){K=null,wd=null,yd=null}function dd(e){e.unpack?Td[e.type]=e.unpack:Td[e.type]=e}function fd(e){nf[0]=e;let t=Yd[(rf[3]&127)<<1|rf[2]>>7];return(t*e+(e>0?.5:-.5)|0)/t}var pd,K,md,q,hd,gd,_d,vd,yd,bd,xd,Sd,Cd,wd,Td,Ed,Dd,Od,kd,Ad,jd,Md,Nd,Pd,Fd,Id,Ld,Rd,zd,Bd,Vd,Hd,Ud,Wd,Gd,Kd,qd,Jd,Yd,Xd,Zd,Qd,$d,ef,tf,nf,rf,af=t((()=>{try{pd=new TextDecoder}catch{}q=0,hd=[],gd=hd,_d=0,vd={},xd=0,Sd=0,Td=[],Dd={useRecords:!1,mapsAsObjects:!0},Od=class{},kd=new Od,kd.name=`MessagePack 0xC1`,Ad=!1,jd=2;try{Function(``)}catch{jd=1/0}Pd=class e{constructor(e){e&&(e.useRecords===!1&&e.mapsAsObjects===void 0&&(e.mapsAsObjects=!0),e.sequential&&e.trusted!==!1&&(e.trusted=!0,!e.structures&&e.useRecords!=0&&(e.structures=[],e.maxSharedStructures||=0)),e.structures?e.structures.sharedLength=e.structures.length:e.getStructures&&((e.structures=[]).uninitialized=!0,e.structures.sharedLength=0),e.int64AsNumber&&(e.int64AsType=`number`)),Object.assign(this,e)}unpack(t,n){if(K)return ld(()=>(ud(),this?this.unpack(t,n):e.prototype.unpack.call(Dd,t,n)));!t.buffer&&t.constructor===ArrayBuffer&&(t=typeof Buffer<`u`?Buffer.from(t):new Uint8Array(t)),typeof n==`object`?(md=n.end||t.length,q=n.start||0):(q=0,md=n>-1?n:t.length),_d=0,Sd=0,bd=null,gd=hd,Cd=null,K=t;try{Ed=t.dataView||(t.dataView=new DataView(t.buffer,t.byteOffset,t.byteLength))}catch(e){throw K=null,t instanceof Uint8Array?e:Error(`Source must be a Uint8Array or Buffer but was a `+(t&&typeof t==`object`?t.constructor.name:typeof t))}if(this instanceof e){if(vd=this,this.structures)return yd=this.structures,Ju(n);(!yd||yd.length>0)&&(yd=[])}else vd=Dd,(!yd||yd.length>0)&&(yd=[]);return Ju(n)}unpackMultiple(e,t){let n,r=0;try{Ad=!0;let i=e.length,a=this?this.unpack(e,i):Zd.unpack(e,i);if(t){if(t(a,r,q)===!1)return;for(;q<i;)if(r=q,t(Ju(),r,q)===!1)return}else{for(n=[a];q<i;)r=q,n.push(Ju());return n}}catch(e){throw e.lastPosition=r,e.values=n,e}finally{Ad=!1,ud()}}_mergeStructures(e,t){e||=[],Object.isFrozen(e)&&(e=e.map(e=>e.slice(0)));for(let t=0,n=e.length;t<n;t++){let n=e[t];n&&(n.isShared=!0,t>=32&&(n.highByte=t-32>>5))}e.sharedLength=e.length;for(let n in t||[])if(n>=0){let r=e[n],i=t[n];i&&(r&&((e.restoreStructures||(e.restoreStructures=[]))[n]=r),e[n]=i)}return this.structures=e}decode(e,t){return this.unpack(e,t)}},Fd=/^[a-zA-Z_$][a-zA-Z\d_$]*$/,Id=(e,t)=>function(){let n=K[q++];if(n===0)return t();let r=e<32?-(e+(n<<5)):e+(n<<5),i=yd[r]||Qu()[r];if(!i)throw Error(`Record id is not defined for `+r);return i.read||=Zu(i,e),i.read()},Ld=$u,Rd=$u,zd=$u,Bd=$u,Vd=!1,Hd=String.fromCharCode,Ud=Array(4096),Wd=(e,t)=>{let n=Xu().map(cd),r=e;t!==void 0&&(e=e<32?-((t<<5)+e):(t<<5)+e,n.highByte=t);let i=yd[e];return i&&(i.isShared||Ad)&&((yd.restoreStructures||(yd.restoreStructures=[]))[e]=i),yd[e]=n,n.read=Zu(n,r),n.read()},Td[0]=()=>{},Td[0].noBuffer=!0,Td[66]=e=>{let t=e.length,n=BigInt(e[0]&128?e[0]-256:e[0]);for(let r=1;r<t;r++)n<<=BigInt(8),n+=BigInt(e[r]);return n},Gd={Error,TypeError,ReferenceError},Td[101]=()=>{let e=Xu();return(Gd[e[0]]||Error)(e[1],{cause:e[2]})},Td[105]=e=>{if(vd.structuredClone===!1)throw Error(`Structured clone extension is disabled`);let t=Ed.getUint32(q-4);wd||=new Map;let n=K[q],r;r=n>=144&&n<160||n==220||n==221?[]:{};let i={target:r};wd.set(t,i);let a=Xu();return i.used?Object.assign(r,a):(i.target=a,a)},Td[112]=e=>{if(vd.structuredClone===!1)throw Error(`Structured clone extension is disabled`);let t=Ed.getUint32(q-4),n=wd.get(t);return n.used=!0,n.target},Td[115]=()=>new Set(Xu()),Kd=[`Int8`,`Uint8`,`Uint8Clamped`,`Int16`,`Uint16`,`Int32`,`Uint32`,`Float32`,`Float64`,`BigInt64`,`BigUint64`].map(e=>e+`Array`),qd=typeof globalThis==`object`?globalThis:window,Td[116]=e=>{let t=e[0],n=Kd[t];if(!n){if(t===16){let t=new ArrayBuffer(e.length-1);return new Uint8Array(t).set(e.subarray(1)),t}throw Error(`Could not find typed array for code `+t)}return new qd[n](Uint8Array.prototype.slice.call(e,1).buffer)},Td[120]=()=>{let e=Xu();return new RegExp(e[0],e[1])},Jd=[],Td[98]=e=>{let t=(e[0]<<24)+(e[1]<<16)+(e[2]<<8)+e[3],n=q;return q+=t-e.length,Cd=Jd,Cd=[id(),id()],Cd.position0=0,Cd.position1=0,Cd.postBundlePosition=q,q=n,Xu()},Td[255]=e=>e.length==4?new Date((e[0]*16777216+(e[1]<<16)+(e[2]<<8)+e[3])*1e3):e.length==8?new Date(((e[0]<<22)+(e[1]<<14)+(e[2]<<6)+(e[3]>>2))/1e6+((e[3]&3)*4294967296+e[4]*16777216+(e[5]<<16)+(e[6]<<8)+e[7])*1e3):e.length==12?new Date(((e[0]<<24)+(e[1]<<16)+(e[2]<<8)+e[3])/1e6+((e[4]&128?-281474976710656:0)+e[6]*1099511627776+e[7]*4294967296+e[8]*16777216+(e[9]<<16)+(e[10]<<8)+e[11])*1e3):new Date(`invalid`),Yd=Array(147);for(let e=0;e<256;e++)Yd[e]=+(`1e`+Math.floor(45.15-e*.30103));Xd=Pd,Zd=new Pd({useRecords:!1}),Qd=Zd.unpack,$d=Zd.unpackMultiple,ef=Zd.unpack,tf={NEVER:0,ALWAYS:1,DECIMAL_ROUND:3,DECIMAL_FIT:4},nf=new Float32Array(1),rf=new Uint8Array(nf.buffer,0,4)}));function of(e,t,n,r){let i=e.byteLength;if(i+1<256){var{target:a,position:o}=n(4+i);a[o++]=199,a[o++]=i+1}else if(i+1<65536){var{target:a,position:o}=n(5+i);a[o++]=200,a[o++]=i+1>>8,a[o++]=i+1&255}else{var{target:a,position:o,targetView:s}=n(7+i);a[o++]=201,s.setUint32(o,i+1),o+=4}a[o++]=116,a[o++]=t,e.buffer||(e=new Uint8Array(e)),a.set(new Uint8Array(e.buffer,e.byteOffset,e.byteLength),o)}function sf(e,t){let n=e.byteLength;var r,i;if(n<256){var{target:r,position:i}=t(n+2);r[i++]=196,r[i++]=n}else if(n<65536){var{target:r,position:i}=t(n+3);r[i++]=197,r[i++]=n>>8,r[i++]=n&255}else{var{target:r,position:i,targetView:a}=t(n+5);r[i++]=198,a.setUint32(i,n),i+=4}r.set(e,i)}function cf(e,t,n,r){let i=e.length;switch(i){case 1:t[n++]=212;break;case 2:t[n++]=213;break;case 4:t[n++]=214;break;case 8:t[n++]=215;break;case 16:t[n++]=216;break;default:i<256?(t[n++]=199,t[n++]=i):i<65536?(t[n++]=200,t[n++]=i>>8,t[n++]=i&255):(t[n++]=201,t[n++]=i>>24,t[n++]=i>>16&255,t[n++]=i>>8&255,t[n++]=i&255)}return t[n++]=r,t.set(e,n),n+=i,n}function lf(e,t){let n,r=t.length*6,i=e.length-r;for(;n=t.pop();){let t=n.offset,a=n.id;e.copyWithin(t+r,t,i),r-=6;let o=t+r;e[o++]=214,e[o++]=105,e[o++]=a>>24,e[o++]=a>>16&255,e[o++]=a>>8&255,e[o++]=a&255,i=t}return e}function uf(e,t,n){if(Cf.length>0){xf.setUint32(Cf.position+e,Y+n-Cf.position-e),Cf.stringsPosition=Y-e;let r=Cf;Cf=null,t(r[0]),t(r[1])}}function df(e){if(e.Class){if(!e.pack&&!e.write)throw Error(`Extension has no pack or write function`);if(e.pack&&!e.type)throw Error(`Extension has no type (numeric code to identify the extension)`);hf.unshift(e.Class),mf.unshift(e)}dd(e)}function ff(e,t){return e.isCompatible=e=>{let n=!e||(t.lastNamedStructuresLength||0)===e.length;return n||t._mergeStructures(e),n},e}var pf,mf,hf,gf,_f,vf,yf,J,bf,xf,Y,Sf,Cf,wf,Tf,Ef,Df,Of,kf,Af,jf,Mf,Nf,Pf,Ff,If,Lf,Rf,zf=t((()=>{af();try{pf=new TextEncoder}catch{}gf=typeof Buffer<`u`,_f=gf?function(e){return Buffer.allocUnsafeSlow(e)}:Uint8Array,vf=gf?Buffer:Uint8Array,yf=gf?4294967296:2144337920,Y=0,Cf=null,Tf=21760,Ef=/[\u0080-\uFFFF]/,Df=Symbol(`record-id`),Of=class extends Pd{constructor(e){super(e),this.offset=0;let t,n,r,i,a=vf.prototype.utf8Write?function(e,t){return J.utf8Write(e,t,J.byteLength-t)}:pf&&pf.encodeInto?function(e,t){return pf.encodeInto(e,J.subarray(t)).written}:!1,o=this;e||={};let s=e&&e.sequential,c=e.structures||e.saveStructures,l=e.maxSharedStructures;if(l??=c?32:0,l>8160)throw Error(`Maximum maxSharedStructure is 8160`);e.structuredClone&&e.moreTypes==null&&(this.moreTypes=!0);let u=e.maxOwnStructures;u??=c?32:64,!this.structures&&e.useRecords!=0&&(this.structures=[]);let d=l>32||u+l>64,f=l+64,p=l+u+64;if(p>8256)throw Error(`Maximum maxSharedStructure + maxOwnStructure is 8192`);let m=[],h=0,g=0;this.pack=this.encode=function(e,a){if(J||(J=new _f(8192),xf=J.dataView||(J.dataView=new DataView(J.buffer,0,8192)),Y=0),Sf=J.length-10,Sf-Y<2048?(J=new _f(J.length),xf=J.dataView||(J.dataView=new DataView(J.buffer,0,J.length)),Sf=J.length-10,Y=0):Y=Y+7&2147483640,t=Y,a&2048&&(Y+=a&255),i=o.structuredClone?new Map:null,o.bundleStrings&&typeof e!=`string`?(Cf=[],Cf.size=1/0):Cf=null,r=o.structures,r){r.uninitialized&&(r=o._mergeStructures(o.getStructures()));let e=r.sharedLength||0;if(e>l)throw Error(`Shared structures is larger than maximum shared structures, try increasing maxSharedStructures to `+r.sharedLength);if(!r.transitions){r.transitions=Object.create(null);for(let t=0;t<e;t++){let e=r[t];if(!e)continue;let n,i=r.transitions;for(let t=0,r=e.length;t<r;t++){let r=e[t];n=i[r],n||=i[r]=Object.create(null),i=n}i[Df]=t+64}this.lastNamedStructuresLength=e}s||(r.nextId=e+64)}n&&=!1;let c;try{o.randomAccessStructure&&e&&e.constructor&&e.constructor===Object?D(e):y(e);let n=Cf;if(Cf&&uf(t,y,0),i&&i.idsToInsert){let e=i.idsToInsert.sort((e,t)=>e.offset>t.offset?1:-1),r=e.length,a=-1;for(;n&&r>0;){let i=e[--r].offset+t;i<n.stringsPosition+t&&a===-1&&(a=0),i>n.position+t?a>=0&&(a+=6):(a>=0&&(xf.setUint32(n.position+t,xf.getUint32(n.position+t)+a),a=-1),n=n.previous,r++)}a>=0&&n&&xf.setUint32(n.position+t,xf.getUint32(n.position+t)+a),Y+=e.length*6,Y>Sf&&w(Y),o.offset=Y;let s=lf(J.subarray(t,Y),e);return i=null,s}return o.offset=Y,a&512?(J.start=t,J.end=Y,J):J.subarray(t,Y)}catch(e){throw c=e,e}finally{if(r&&(_(),n&&o.saveStructures)){let n=r.sharedLength||0,i=J.subarray(t,Y),s=ff(r,o);if(!c)return o.saveStructures(s,s.isCompatible)===!1?o.pack(e,a):(o.lastNamedStructuresLength=n,J.length>1073741824&&(J=null),i)}J.length>1073741824&&(J=null),a&1024&&(Y=t)}};let _=()=>{g<10&&g++;let e=r.sharedLength||0;if(r.length>e&&!s&&(r.length=e),h>1e4)r.transitions=null,g=0,h=0,m.length>0&&(m=[]);else if(m.length>0&&!s){for(let e=0,t=m.length;e<t;e++)m[e][Df]=0;m=[]}},v=e=>{var t=e.length;t<16?J[Y++]=144|t:t<65536?(J[Y++]=220,J[Y++]=t>>8,J[Y++]=t&255):(J[Y++]=221,xf.setUint32(Y,t),Y+=4);for(let n=0;n<t;n++)y(e[n])},y=e=>{Y>Sf&&(J=w(Y));var n=typeof e,r;if(n===`string`){let n=e.length;if(Cf&&n>=4&&n<4096){if((Cf.size+=n)>Tf){let e,n=(Cf[0]?Cf[0].length*3+Cf[1].length:0)+10;Y+n>Sf&&(J=w(Y+n));let r;Cf.position?(r=Cf,J[Y]=200,Y+=3,J[Y++]=98,e=Y-t,Y+=4,uf(t,y,0),xf.setUint16(e+t-3,Y-t-e)):(J[Y++]=214,J[Y++]=98,e=Y-t,Y+=4),Cf=[``,``],Cf.previous=r,Cf.size=0,Cf.position=e}let r=Ef.test(e);Cf[+!r]+=e,J[Y++]=193,y(r?-n:n);return}let i;i=n<32?1:n<256?2:n<65536?3:5;let o=n*3;if(Y+o>Sf&&(J=w(Y+o)),n<64||!a){let t,a,o,s=Y+i;for(t=0;t<n;t++)a=e.charCodeAt(t),a<128?J[s++]=a:a<2048?(J[s++]=a>>6|192,J[s++]=a&63|128):(a&64512)==55296&&((o=e.charCodeAt(t+1))&64512)==56320?(a=65536+((a&1023)<<10)+(o&1023),t++,J[s++]=a>>18|240,J[s++]=a>>12&63|128,J[s++]=a>>6&63|128,J[s++]=a&63|128):(J[s++]=a>>12|224,J[s++]=a>>6&63|128,J[s++]=a&63|128);r=s-Y-i}else r=a(e,Y+i);r<32?J[Y++]=160|r:r<256?(i<2&&J.copyWithin(Y+2,Y+1,Y+1+r),J[Y++]=217,J[Y++]=r):r<65536?(i<3&&J.copyWithin(Y+3,Y+2,Y+2+r),J[Y++]=218,J[Y++]=r>>8,J[Y++]=r&255):(i<5&&J.copyWithin(Y+5,Y+3,Y+3+r),J[Y++]=219,xf.setUint32(Y,r),Y+=4),Y+=r}else if(n===`number`){if(e>>>0===e)e<32||e<128&&this.useRecords===!1||e<64&&!this.randomAccessStructure?J[Y++]=e:e<256?(J[Y++]=204,J[Y++]=e):e<65536?(J[Y++]=205,J[Y++]=e>>8,J[Y++]=e&255):(J[Y++]=206,xf.setUint32(Y,e),Y+=4);else if((e|0)===e)e>=-32?J[Y++]=256+e:e>=-128?(J[Y++]=208,J[Y++]=e+256):e>=-32768?(J[Y++]=209,xf.setInt16(Y,e),Y+=2):(J[Y++]=210,xf.setInt32(Y,e),Y+=4);else{let t;if((t=this.useFloat32)>0&&e<4294967296&&e>=-2147483648){J[Y++]=202,xf.setFloat32(Y,e);let n;if(t<4||((n=e*Yd[(J[Y]&127)<<1|J[Y+1]>>7])|0)===n){Y+=4;return}Y--}J[Y++]=203,xf.setFloat64(Y,e),Y+=8}}else if(n===`object`||n===`function`){if(!e)J[Y++]=192;else{if(i){let n=i.get(e);if(n){n.id||=(i.idsToInsert||(i.idsToInsert=[])).push(n),J[Y++]=214,J[Y++]=112,xf.setUint32(Y,n.id),Y+=4;return}i.set(e,{offset:Y-t})}let a=e.constructor;if(a===Object)C(e);else if(a===Array)v(e);else if(a===Map){if(this.mapAsEmptyObject)J[Y++]=128;else{r=e.size,r<16?J[Y++]=128|r:r<65536?(J[Y++]=222,J[Y++]=r>>8,J[Y++]=r&255):(J[Y++]=223,xf.setUint32(Y,r),Y+=4);for(let[t,n]of e)y(t),y(n)}}else{for(let t=0,n=mf.length;t<n;t++){let n=hf[t];if(e instanceof n){let n=mf[t];if(n.write){n.type&&(J[Y++]=212,J[Y++]=n.type,J[Y++]=0);let t=n.write.call(this,e);t===e?Array.isArray(e)?v(e):C(e):y(t);return}let r=J,i=xf,a=Y;J=null;let o;try{o=n.pack.call(this,e,e=>(J=r,r=null,Y+=e,Y>Sf&&w(Y),{target:J,targetView:xf,position:Y-e}),y)}finally{r&&(J=r,xf=i,Y=a,Sf=J.length-10)}o&&(o.length+Y>Sf&&w(o.length+Y),Y=cf(o,J,Y,n.type));return}}if(Array.isArray(e))v(e);else{if(e.toJSON){let t=e.toJSON();if(t!==e)return y(t)}if(n===`function`)return y(this.writeFunction&&this.writeFunction(e));C(e)}}}}else if(n===`boolean`)J[Y++]=e?195:194;else if(n===`bigint`){if(e<BigInt(1)<<BigInt(63)&&e>=-(BigInt(1)<<BigInt(63)))J[Y++]=211,xf.setBigInt64(Y,e);else if(e<BigInt(1)<<BigInt(64)&&e>0)J[Y++]=207,xf.setBigUint64(Y,e);else if(this.largeBigIntToFloat)J[Y++]=203,xf.setFloat64(Y,Number(e));else if(this.largeBigIntToString)return y(e.toString());else if(this.useBigIntExtension&&e<BigInt(2)**BigInt(1023)&&e>-(BigInt(2)**BigInt(1023))){J[Y++]=199,Y++,J[Y++]=66;let t=[],n;do{let r=e&BigInt(255);n=(r&BigInt(128))===BigInt(e<BigInt(0)?128:0),t.push(r),e>>=BigInt(8)}while(e!==BigInt(0)&&e!==BigInt(-1)||!n);J[Y-2]=t.length;for(let e=t.length;e>0;)J[Y++]=Number(t[--e]);return}else throw RangeError(e+` was too large to fit in MessagePack 64-bit integer format, use useBigIntExtension, or set largeBigIntToFloat to convert to float-64, or set largeBigIntToString to convert to string`);Y+=8}else if(n===`undefined`)this.encodeUndefinedAsNil?J[Y++]=192:(J[Y++]=212,J[Y++]=0,J[Y++]=0);else throw Error(`Unknown type: `+n)},b=this.variableMapSize||this.coercibleKeyAsNumber||this.skipValues?e=>{let t;if(this.skipValues){t=[];for(let n in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(n))&&!this.skipValues.includes(e[n])&&t.push(n)}else t=Object.keys(e);let n=t.length;n<16?J[Y++]=128|n:n<65536?(J[Y++]=222,J[Y++]=n>>8,J[Y++]=n&255):(J[Y++]=223,xf.setUint32(Y,n),Y+=4);let r;if(this.coercibleKeyAsNumber)for(let i=0;i<n;i++){r=t[i];let n=Number(r);y(isNaN(n)?r:n),y(e[r])}else for(let i=0;i<n;i++)y(r=t[i]),y(e[r])}:e=>{J[Y++]=222;let n=Y-t;Y+=2;let r=0;for(let t in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(t))&&(y(t),y(e[t]),r++);if(r>65535)throw Error(`Object is too large to serialize with fast 16-bit map size, use the "variableMapSize" option to serialize this object`);J[n+++t]=r>>8,J[n+t]=r&255},x=this.useRecords===!1?b:e.progressiveRecords&&!d?e=>{let n,i=r.transitions||(r.transitions=Object.create(null)),a=Y++-t,o;for(let s in e)if(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(s)){if(n=i[s],n)i=n;else{let c=Object.keys(e),l=i;i=r.transitions;let u=0;for(let e=0,t=c.length;e<t;e++){let t=c[e];n=i[t],n||(n=i[t]=Object.create(null),u++),i=n}a+t+1==Y?(Y--,T(i,c,u)):E(i,c,a,u),o=!0,i=l[s]}y(e[s])}if(!o){let n=i[Df];n?J[a+t]=n:E(i,Object.keys(e),a,0)}}:e=>{let t,n=r.transitions||(r.transitions=Object.create(null)),i=0;for(let r in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(r))&&(t=n[r],t||(t=n[r]=Object.create(null),i++),n=t);let a=n[Df];a?a>=96&&d?(J[Y++]=((a-=96)&31)+96,J[Y++]=a>>5):J[Y++]=a:T(n,n.__keys__||Object.keys(e),i);for(let t in e)(typeof e.hasOwnProperty!=`function`||e.hasOwnProperty(t))&&y(e[t])},S=typeof this.useRecords==`function`&&this.useRecords,C=S?e=>{S(e)?x(e):b(e)}:x,w=e=>{let n;if(e>16777216){if(e-t>yf)throw Error(`Packed buffer would be larger than maximum buffer size`);n=Math.min(yf,Math.round(Math.max((e-t)*(e>67108864?1.25:2),4194304)/4096)*4096)}else n=(Math.max(e-t<<2,J.length-1)>>12)+1<<12;let r=new _f(n);return xf=r.dataView||=new DataView(r.buffer,0,n),e=Math.min(e,J.length),J.copy?J.copy(r,0,t,e):r.set(J.slice(t,e)),Y-=t,t=0,Sf=r.length-10,J=r},T=(e,t,i)=>{let a=r.nextId;a||=64,a<f&&this.shouldShareStructure&&!this.shouldShareStructure(t)?(a=r.nextOwnId,a<p||(a=f),r.nextOwnId=a+1):(a>=p&&(a=f),r.nextId=a+1);let o=t.highByte=a>=96&&d?a-96>>5:-1;e[Df]=a,e.__keys__=t,r[a-64]=t,a<f?(t.isShared=!0,r.sharedLength=a-63,n=!0,o>=0?(J[Y++]=(a&31)+96,J[Y++]=o):J[Y++]=a):(o>=0?(J[Y++]=213,J[Y++]=114,J[Y++]=(a&31)+96,J[Y++]=o):(J[Y++]=212,J[Y++]=114,J[Y++]=a),i&&(h+=g*i),m.length>=u&&(m.shift()[Df]=0),m.push(e),y(t))},E=(e,n,r,i)=>{let a=J,o=Y,s=Sf,c=t;J=bf,Y=0,t=0,J||(bf=J=new _f(8192)),Sf=J.length-10,T(e,n,i),bf=J;let l=Y;if(J=a,Y=o,Sf=s,t=c,l>1){let e=Y+l-1;e>Sf&&w(e);let n=r+t;J.copyWithin(n+l,n+1,Y),J.set(bf.slice(0,l),n),Y=e}else J[r+t]=bf[0]},D=e=>{let i=wf(e,J,t,Y,r,w,(e,t,r)=>{if(r)return n=!0;Y=t;let i=J;return y(e),_(),i===J?Y:{position:Y,targetView:xf,target:J}},this);if(i===0)return C(e);Y=i}}useBuffer(e){J=e,J.dataView||(J.dataView=new DataView(J.buffer,J.byteOffset,J.byteLength)),xf=J.dataView,Y=0}set position(e){Y=e}get position(){return Y}set buffer(e){J=e}get buffer(){return J}clearSharedData(){this.structures&&=[],this.typedStructs&&=[]}},hf=[Date,Set,Error,RegExp,ArrayBuffer,Object.getPrototypeOf(Uint8Array.prototype).constructor,Od],mf=[{pack(e,t,n){let r=e.getTime()/1e3;if((this.useTimestamp32||e.getMilliseconds()===0)&&r>=0&&r<4294967296){let{target:e,targetView:n,position:i}=t(6);e[i++]=214,e[i++]=255,n.setUint32(i,r)}else if(r>0&&r<4294967296){let{target:n,targetView:i,position:a}=t(10);n[a++]=215,n[a++]=255,i.setUint32(a,e.getMilliseconds()*4e6+(r/1e3/4294967296|0)),i.setUint32(a+4,r)}else if(isNaN(r)){if(this.onInvalidDate)return t(0),n(this.onInvalidDate());let{target:e,targetView:r,position:i}=t(3);e[i++]=212,e[i++]=255,e[i++]=255}else{let{target:n,targetView:i,position:a}=t(15);n[a++]=199,n[a++]=12,n[a++]=255,i.setUint32(a,e.getMilliseconds()*1e6),i.setBigInt64(a+4,BigInt(Math.floor(r)))}}},{pack(e,t,n){if(this.setAsEmptyObject)return t(0),n({});let r=Array.from(e),{target:i,position:a}=t(this.moreTypes?3:0);this.moreTypes&&(i[a++]=212,i[a++]=115,i[a++]=0),n(r)}},{pack(e,t,n){let{target:r,position:i}=t(this.moreTypes?3:0);this.moreTypes&&(r[i++]=212,r[i++]=101,r[i++]=0),n([e.name,e.message,e.cause])}},{pack(e,t,n){let{target:r,position:i}=t(this.moreTypes?3:0);this.moreTypes&&(r[i++]=212,r[i++]=120,r[i++]=0),n([e.source,e.flags])}},{pack(e,t){this.moreTypes?of(e,16,t):sf(gf?Buffer.from(e):new Uint8Array(e),t)}},{pack(e,t){let n=e.constructor;n!==vf&&this.moreTypes?of(e,Kd.indexOf(n.name),t):sf(e,t)}},{pack(e,t){let{target:n,position:r}=t(1);n[r]=193}}],kf=new Of({useRecords:!1}),Af=kf.pack,jf=kf.pack,Mf=Of,{NEVER:Nf,ALWAYS:Pf,DECIMAL_ROUND:Ff,DECIMAL_FIT:If}=tf,Lf=1024,Rf=2048}));function Bf(e,t={}){if(!e||typeof e!=`object`)throw Error(`first argument must be an Iterable, Async Iterable, or a Promise for an Async Iterable`);if(typeof e[Symbol.iterator]==`function`)return Vf(e,t);if(typeof e.then==`function`||typeof e[Symbol.asyncIterator]==`function`)return Hf(e,t);throw Error(`first argument must be an Iterable, Async Iterable, Iterator, Async Iterator, or a Promise`)}function*Vf(e,t){let n=new Of(t);for(let t of e)yield n.pack(t)}async function*Hf(e,t){let n=new Of(t);for await(let t of e)yield n.pack(t)}function Uf(e,t={}){if(!e||typeof e!=`object`)throw Error(`first argument must be an Iterable, Async Iterable, Iterator, Async Iterator, or a promise`);let n=new Pd(t),r,i=e=>{let t;r&&=(e=Buffer.concat([r,e]),void 0);try{t=n.unpackMultiple(e)}catch(n){if(n.incomplete)r=e.slice(n.lastPosition),t=n.values;else throw n}return t};if(typeof e[Symbol.iterator]==`function`)return(function*(){for(let t of e)yield*i(t)})();if(typeof e[Symbol.asyncIterator]==`function`)return(async function*(){for await(let t of e)yield*i(t)})()}var Wf,Gf,Kf=t((()=>{zf(),af(),Wf=Uf,Gf=Bf})),qf=n({ALWAYS:()=>Pf,C1:()=>kd,DECIMAL_FIT:()=>If,DECIMAL_ROUND:()=>Ff,Decoder:()=>Xd,Encoder:()=>Mf,FLOAT32_OPTIONS:()=>tf,NEVER:()=>Nf,Packr:()=>Of,RESERVE_START_SPACE:()=>Rf,RESET_BUFFER_MODE:()=>Lf,REUSE_BUFFER_MODE:()=>512,Unpackr:()=>Pd,addExtension:()=>df,clearSource:()=>ud,decode:()=>ef,decodeIter:()=>Wf,encode:()=>jf,encodeIter:()=>Gf,isNativeAccelerationEnabled:()=>Vd,mapsAsObjects:()=>!0,pack:()=>Af,roundFloat32:()=>fd,unpack:()=>Qd,unpackMultiple:()=>$d,useRecords:()=>!1}),Jf=t((()=>{zf(),af(),Kf()})),Yf=r((t=>{var n=Hu(),r=Uu(),i=Wu(),a=Gu(),o=Ku(),s=Ru(),c=qu(),l=Lu(),u=(Jf(),e(qf));t.Room=class e{constructor(e,t){this.onStateChange=o.createSignal(),this.onError=o.createSignal(),this.onLeave=o.createSignal(),this.onJoin=o.createSignal(),this.hasJoined=!1,this.onMessageHandlers=a.createNanoEvents(),this.roomId=null,this.name=e,this.packr=new u.Packr,this.packr.encode(void 0),t&&(this.serializer=new(i.getSerializer(`schema`)),this.rootSchema=t,this.serializer.state=new t),this.onError((e,t)=>console.warn?.call(console,`colyseus.js - onError => (${e}) ${t}`)),this.onLeave(()=>this.removeAllListeners())}connect(t,r,i=this,a,o){let s=new n.Connection(a.protocol);if(i.connection=s,s.events.onmessage=e.prototype.onMessageCallback.bind(i),s.events.onclose=function(e){var t;i.hasJoined?e.code===l.CloseCode.DEVMODE_RESTART&&r?r():(i.onLeave.invoke(e.code,e.reason),i.destroy()):((t=console.warn)==null||t.call(console,`Room connection was closed unexpectedly (${e.code}): ${e.reason}`),i.onError.invoke(e.code,e.reason))},s.events.onerror=function(e){var t;(t=console.warn)==null||t.call(console,`Room, onError (${e.code}): ${e.reason}`),i.onError.invoke(e.code,e.reason)},a.protocol===`h3`){let e=new URL(t);s.connect(e.origin,a)}else s.connect(t,o)}leave(e=!0){return new Promise(t=>{this.onLeave(e=>t(e)),this.connection?e?(this.packr.buffer[0]=r.Protocol.LEAVE_ROOM,this.connection.send(this.packr.buffer.subarray(0,1))):this.connection.close():this.onLeave.invoke(l.CloseCode.CONSENTED)})}onMessage(e,t){return this.onMessageHandlers.on(this.getMessageHandlerKey(e),t)}send(e,t){let n={offset:1};this.packr.buffer[0]=r.Protocol.ROOM_DATA,typeof e==`string`?s.encode.string(this.packr.buffer,e,n):s.encode.number(this.packr.buffer,e,n),this.packr.position=0;let i=t===void 0?this.packr.buffer.subarray(0,n.offset):this.packr.pack(t,2048+n.offset);this.connection.send(i)}sendUnreliable(e,t){let n={offset:1};this.packr.buffer[0]=r.Protocol.ROOM_DATA,typeof e==`string`?s.encode.string(this.packr.buffer,e,n):s.encode.number(this.packr.buffer,e,n),this.packr.position=0;let i=t===void 0?this.packr.buffer.subarray(0,n.offset):this.packr.pack(t,2048+n.offset);this.connection.sendUnreliable(i)}sendBytes(e,t){let n={offset:1};if(this.packr.buffer[0]=r.Protocol.ROOM_DATA_BYTES,typeof e==`string`?s.encode.string(this.packr.buffer,e,n):s.encode.number(this.packr.buffer,e,n),t.byteLength+n.offset>this.packr.buffer.byteLength){let e=new Uint8Array(n.offset+t.byteLength);e.set(this.packr.buffer),this.packr.useBuffer(e)}this.packr.buffer.set(t,n.offset),this.connection.send(this.packr.buffer.subarray(0,n.offset+t.byteLength))}get state(){return this.serializer.getState()}removeAllListeners(){this.onJoin.clear(),this.onStateChange.clear(),this.onError.clear(),this.onLeave.clear(),this.onMessageHandlers.events={},this.serializer instanceof c.SchemaSerializer&&(this.serializer.decoder.root.callbacks={})}onMessageCallback(e){let t=new Uint8Array(e.data),n={offset:1},a=t[0];if(a===r.Protocol.JOIN_ROOM){let e=s.decode.utf8Read(t,n,t[n.offset++]);if(this.serializerId=s.decode.utf8Read(t,n,t[n.offset++]),!this.serializer){let e=i.getSerializer(this.serializerId);this.serializer=new e}t.byteLength>n.offset&&this.serializer.handshake&&this.serializer.handshake(t,n),this.reconnectionToken=`${this.roomId}:${e}`,this.hasJoined=!0,this.onJoin.invoke(),this.packr.buffer[0]=r.Protocol.JOIN_ROOM,this.connection.send(this.packr.buffer.subarray(0,1))}else if(a===r.Protocol.ERROR){let e=s.decode.number(t,n),r=s.decode.string(t,n);this.onError.invoke(e,r)}else if(a===r.Protocol.LEAVE_ROOM)this.leave();else if(a===r.Protocol.ROOM_STATE)this.serializer.setState(t,n),this.onStateChange.invoke(this.serializer.getState());else if(a===r.Protocol.ROOM_STATE_PATCH)this.serializer.patch(t,n),this.onStateChange.invoke(this.serializer.getState());else if(a===r.Protocol.ROOM_DATA){let e=s.decode.stringCheck(t,n)?s.decode.string(t,n):s.decode.number(t,n),r=t.byteLength>n.offset?u.unpack(t,{start:n.offset}):void 0;this.dispatchMessage(e,r)}else if(a===r.Protocol.ROOM_DATA_BYTES){let e=s.decode.stringCheck(t,n)?s.decode.string(t,n):s.decode.number(t,n);this.dispatchMessage(e,t.subarray(n.offset))}}dispatchMessage(e,t){var n;let r=this.getMessageHandlerKey(e);this.onMessageHandlers.events[r]?this.onMessageHandlers.emit(r,t):this.onMessageHandlers.events[`*`]?this.onMessageHandlers.emit(`*`,e,t):(n=console.warn)==null||n.call(console,`colyseus.js: onMessage() not registered for type '${e}'.`)}destroy(){this.serializer&&this.serializer.teardown()}getMessageHandlerKey(e){switch(typeof e){case`string`:return e;case`number`:return`i${e}`;default:throw Error(`invalid message type.`)}}}})),Xf=n({del:()=>np,get:()=>$f,patch:()=>tp,post:()=>ep,put:()=>rp,send:()=>Qf});function Zf(e,t){t.headers=e.headers||{},t.statusMessage=e.statusText,t.statusCode=e.status,t.data=e.response}function Qf(e,t,n){return new Promise(function(r,i){n||={};var a=new XMLHttpRequest,o,s,c,l=n.body,u=n.headers||{};for(o in n.timeout&&(a.timeout=n.timeout),a.ontimeout=a.onerror=function(e){e.timeout=e.type==`timeout`,i(e)},a.onabort=function(e){e.aborted=!0,i(e)},a.open(e,t.href||t),a.onload=function(){for(c=a.getAllResponseHeaders().trim().split(/[\r\n]+/),Zf(a,a);s=c.shift();)s=s.split(`: `),a.headers[s.shift().toLowerCase()]=s.join(`: `);if(s=a.headers[`content-type`],s&&~s.indexOf(`application/json`))try{a.data=JSON.parse(a.data,n.reviver)}catch(e){return Zf(a,e),i(e)}(a.status>=400?i:r)(a)},typeof FormData<`u`&&l instanceof FormData||l&&typeof l==`object`&&(u[`content-type`]=`application/json`,l=JSON.stringify(l)),a.withCredentials=!!n.withCredentials,u)a.setRequestHeader(o,u[o]);a.send(l),n.signal&&n.signal.addEventListener(`abort`,function(){a.abort()})})}var $f,ep,tp,np,rp,ip=t((()=>{$f=Qf.bind(Qf,`GET`),ep=Qf.bind(Qf,`POST`),tp=Qf.bind(Qf,`PATCH`),np=Qf.bind(Qf,`DELETE`),rp=Qf.bind(Qf,`PUT`)})),ap=r((t=>{var n=Lu(),r=(ip(),e(Xf));function i(e){var t=Object.create(null);return e&&Object.keys(e).forEach(function(n){if(n!=="default"){var r=Object.getOwnPropertyDescriptor(e,n);Object.defineProperty(t,n,r.get?r:{enumerable:!0,get:function(){return e[n]}})}}),t.default=e,Object.freeze(t)}var a=i(r);t.HTTP=class{constructor(e,t={}){this.client=e,this.headers=t}get(e,t={}){return this.request(`get`,e,t)}post(e,t={}){return this.request(`post`,e,t)}del(e,t={}){return this.request(`del`,e,t)}put(e,t={}){return this.request(`put`,e,t)}request(e,t,r={}){return a[e](this.client.getHttpEndpoint(t),this.getOptions(r)).catch(e=>{if(e.aborted)throw new n.AbortError(`Request aborted`);let t=e.statusCode,r=e.data?.error||e.statusMessage||e.message;throw!t&&!r?e:new n.ServerError(t,r)})}getOptions(e){return e.headers=Object.assign({},this.headers,e.headers),this.authToken&&(e.headers.Authorization=`Bearer ${this.authToken}`),typeof cc<`u`&&cc.sys&&cc.sys.isNative||(e.withCredentials=!0),e}}})),op=r((t=>{var n=(Iu(),e(Ql)),r;function i(){if(!r)try{r=typeof cc<`u`&&cc.sys&&cc.sys.localStorage?cc.sys.localStorage:window.localStorage}catch{}return!r&&globalThis.indexedDB!==void 0&&(r=new c),r||={cache:{},setItem:function(e,t){this.cache[e]=t},getItem:function(e){this.cache[e]},removeItem:function(e){delete this.cache[e]}},r}function a(e,t){i().setItem(e,t)}function o(e){i().removeItem(e)}function s(e,t){let n=i().getItem(e);typeof Promise>`u`||!(n instanceof Promise)?t(n):n.then(e=>t(e))}var c=class{constructor(){this.dbPromise=new Promise(e=>{let t=indexedDB.open(`_colyseus_storage`,1);t.onupgradeneeded=()=>t.result.createObjectStore(`store`),t.onsuccess=()=>e(t.result)})}tx(e,t){return n.__awaiter(this,void 0,void 0,function*(){return t((yield this.dbPromise).transaction(`store`,e).objectStore(`store`))})}setItem(e,t){return this.tx(`readwrite`,n=>n.put(t,e)).then()}getItem(e){return n.__awaiter(this,void 0,void 0,function*(){let t=yield this.tx(`readonly`,t=>t.get(e));return new Promise(e=>{t.onsuccess=()=>e(t.result)})})}removeItem(e){return this.tx(`readwrite`,t=>t.delete(e)).then()}};t.getItem=s,t.removeItem=o,t.setItem=a})),sp=r((t=>{var n=(Iu(),e(Ql)),r=op(),i=Gu(),a,o,s,c,l=class{constructor(e){this.http=e,this.settings={path:`/auth`,key:`colyseus-auth-token`},a.set(this,!1),o.set(this,void 0),s.set(this,void 0),c.set(this,i.createNanoEvents()),r.getItem(this.settings.key,e=>this.token=e)}set token(e){this.http.authToken=e}get token(){return this.http.authToken}onChange(e){let t=n.__classPrivateFieldGet(this,c,`f`).on(`change`,e);return n.__classPrivateFieldGet(this,a,`f`)||n.__classPrivateFieldSet(this,o,new Promise((e,t)=>{this.getUserData().then(e=>{this.emitChange(Object.assign(Object.assign({},e),{token:this.token}))}).catch(e=>{this.emitChange({user:null,token:void 0})}).finally(()=>{e()})}),`f`),n.__classPrivateFieldSet(this,a,!0,`f`),t}getUserData(){return n.__awaiter(this,void 0,void 0,function*(){if(this.token)return(yield this.http.get(`${this.settings.path}/userdata`)).data;throw Error(`missing auth.token`)})}registerWithEmailAndPassword(e,t,r){return n.__awaiter(this,void 0,void 0,function*(){let n=(yield this.http.post(`${this.settings.path}/register`,{body:{email:e,password:t,options:r}})).data;return this.emitChange(n),n})}signInWithEmailAndPassword(e,t){return n.__awaiter(this,void 0,void 0,function*(){let n=(yield this.http.post(`${this.settings.path}/login`,{body:{email:e,password:t}})).data;return this.emitChange(n),n})}signInAnonymously(e){return n.__awaiter(this,void 0,void 0,function*(){let t=(yield this.http.post(`${this.settings.path}/anonymous`,{body:{options:e}})).data;return this.emitChange(t),t})}sendPasswordResetEmail(e){return n.__awaiter(this,void 0,void 0,function*(){return(yield this.http.post(`${this.settings.path}/forgot-password`,{body:{email:e}})).data})}signInWithProvider(e){return n.__awaiter(this,arguments,void 0,function*(e,t={}){return new Promise((r,i)=>{let a=t.width||480,o=t.height||768,c=this.token?`?token=${this.token}`:``,l=`Login with ${e[0].toUpperCase()+e.substring(1)}`,u=this.http.client.getHttpEndpoint(`${t.prefix||`${this.settings.path}/provider`}/${e}${c}`),d=screen.width/2-a/2,f=screen.height/2-o/2;n.__classPrivateFieldSet(this,s,window.open(u,l,`toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=`+a+`, height=`+o+`, top=`+f+`, left=`+d),`f`);let p=e=>{(e.data.user!==void 0||e.data.token!==void 0)&&(clearInterval(m),n.__classPrivateFieldGet(this,s,`f`).close(),n.__classPrivateFieldSet(this,s,void 0,`f`),window.removeEventListener(`message`,p),e.data.error===void 0?(r(e.data),this.emitChange(e.data)):i(e.data.error))},m=setInterval(()=>{(!n.__classPrivateFieldGet(this,s,`f`)||n.__classPrivateFieldGet(this,s,`f`).closed)&&(n.__classPrivateFieldSet(this,s,void 0,`f`),i(`cancelled`),window.removeEventListener(`message`,p))},200);window.addEventListener(`message`,p)})})}signOut(){return n.__awaiter(this,void 0,void 0,function*(){this.emitChange({user:null,token:null})})}emitChange(e){e.token!==void 0&&(this.token=e.token,e.token===null?r.removeItem(this.settings.key):r.setItem(this.settings.key,e.token)),n.__classPrivateFieldGet(this,c,`f`).emit(`change`,e)}};a=new WeakMap,o=new WeakMap,s=new WeakMap,c=new WeakMap,t.Auth=l})),cp=r((e=>{function t(e){let t=(window==null?void 0:window.location)?.hostname||`localhost`,n=e.hostname.split(`.`),r=!e.hostname.includes(`trycloudflare.com`)&&!e.hostname.includes(`discordsays.com`)&&n.length>2?`/${n[0]}`:``;return e.pathname.startsWith(`/.proxy`)?`${e.protocol}//${t}${r}${e.pathname}${e.search}`:`${e.protocol}//${t}/.proxy/colyseus${r}${e.pathname}${e.search}`}e.discordURLBuilder=t})),lp=r((t=>{var n=(Iu(),e(Ql)),r=Lu(),i=Yf(),a=ap(),o=sp(),s=cp(),c=class e extends Error{constructor(t,n){super(t),this.code=n,this.name=`MatchMakeError`,Object.setPrototypeOf(this,e.prototype)}},l=typeof window<`u`&&(window==null?void 0:window.location)?.hostname!==void 0?`${window.location.protocol.replace(`http`,`ws`)}//${window.location.hostname}${window.location.port&&`:${window.location.port}`}`:`ws://127.0.0.1:2567`,u=class{constructor(e=l,t){if(typeof e==`string`){let t=e.startsWith(`/`)?new URL(e,l):new URL(e),n=t.protocol===`https:`||t.protocol===`wss:`,r=Number(t.port||(n?443:80));this.settings={hostname:t.hostname,pathname:t.pathname,port:r,secure:n,searchParams:t.searchParams.toString()||void 0}}else e.port===void 0&&(e.port=e.secure?443:80),e.pathname===void 0&&(e.pathname=``),this.settings=e;this.settings.pathname.endsWith(`/`)&&(this.settings.pathname=this.settings.pathname.slice(0,-1)),this.http=new a.HTTP(this,t?.headers||{}),this.auth=new o.Auth(this.http),this.urlBuilder=t?.urlBuilder,!this.urlBuilder&&typeof window<`u`&&((window==null?void 0:window.location)?.hostname)?.includes(`discordsays.com`)&&(this.urlBuilder=s.discordURLBuilder,console.log(`Colyseus SDK: Discord Embedded SDK detected. Using custom URL builder.`))}joinOrCreate(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`joinOrCreate`,e,t,n)})}create(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`create`,e,t,n)})}join(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`join`,e,t,n)})}joinById(e){return n.__awaiter(this,arguments,void 0,function*(e,t={},n){return yield this.createMatchMakeRequest(`joinById`,e,t,n)})}reconnect(e,t){return n.__awaiter(this,void 0,void 0,function*(){if(typeof e==`string`&&typeof t==`string`)throw Error("DEPRECATED: .reconnect() now only accepts 'reconnectionToken' as argument.\nYou can get this token from previously connected `room.reconnectionToken`");let[n,r]=e.split(`:`);if(!n||!r)throw Error(`Invalid reconnection token format.
The format should be roomId:reconnectionToken`);return yield this.createMatchMakeRequest(`reconnect`,n,{reconnectionToken:r},t)})}consumeSeatReservation(e,t,i){return n.__awaiter(this,void 0,void 0,function*(){let a=this.createRoom(e.room.name,t);a.roomId=e.room.roomId,a.sessionId=e.sessionId;let o={sessionId:a.sessionId};e.reconnectionToken&&(o.reconnectionToken=e.reconnectionToken);let s=i||a;return a.connect(this.buildEndpoint(e.room,o,e.protocol),e.devMode&&(()=>n.__awaiter(this,void 0,void 0,function*(){console.info(`[Colyseus devMode]: ${String.fromCodePoint(128260)} Re-establishing connection with room id '${a.roomId}'...`);let r=0,i=()=>n.__awaiter(this,void 0,void 0,function*(){r++;try{yield this.consumeSeatReservation(e,t,s),console.info(`[Colyseus devMode]: ${String.fromCodePoint(9989)} Successfully re-established connection with room '${a.roomId}'`)}catch{r<8?(console.info(`[Colyseus devMode]: ${String.fromCodePoint(128260)} retrying... (${r} out of 8)`),setTimeout(i,2e3)):console.info(`[Colyseus devMode]: ${String.fromCodePoint(10060)} Failed to reconnect. Is your server running? Please check server logs.`)}});setTimeout(i,2e3)})),s,e,this.http.headers),new Promise((e,t)=>{let n=(e,n)=>t(new r.ServerError(e,n));s.onError.once(n),s.onJoin.once(()=>{s.onError.remove(n),e(s)})})})}createMatchMakeRequest(e,t){return n.__awaiter(this,arguments,void 0,function*(e,t,n={},r,i){let a=(yield this.http.post(`matchmake/${e}/${t}`,{headers:{Accept:`application/json`,"Content-Type":`application/json`},body:JSON.stringify(n)})).data;if(a.error)throw new c(a.error,a.code);return e===`reconnect`&&(a.reconnectionToken=n.reconnectionToken),yield this.consumeSeatReservation(a,r,i)})}createRoom(e,t){return new i.Room(e,t)}buildEndpoint(e,t={},n=`ws`){let r=this.settings.searchParams||``;this.http.authToken&&(t._authToken=this.http.authToken);for(let e in t)t.hasOwnProperty(e)&&(r+=(r?`&`:``)+`${e}=${t[e]}`);n===`h3`&&(n=`http`);let i=this.settings.secure?`${n}s://`:`${n}://`;e.publicAddress?i+=`${e.publicAddress}`:i+=`${this.settings.hostname}${this.getEndpointPort()}${this.settings.pathname}`;let a=`${i}/${e.processId}/${e.roomId}?${r}`;return this.urlBuilder?this.urlBuilder(new URL(a)):a}getHttpEndpoint(e=``){let t=e.startsWith(`/`)?e:`/${e}`,n=`${this.settings.secure?`https`:`http`}://${this.settings.hostname}${this.getEndpointPort()}${this.settings.pathname}${t}`;return this.settings.searchParams&&(n+=`?${this.settings.searchParams}`),this.urlBuilder?this.urlBuilder(new URL(n)):n}getEndpointPort(){return this.settings.port!==80&&this.settings.port!==443?`:${this.settings.port}`:``}};u.VERSION=`0.16.22`,t.Client=u,t.MatchMakeError=c})),up=r((e=>{e.NoneSerializer=class{setState(e){}getState(){return null}patch(e){}teardown(){}handshake(e){}}})),dp=r((e=>{Zl();var t=lp(),n=Uu(),r=Yf(),i=sp(),a=Lu(),o=qu(),s=up(),c=Wu();c.registerSerializer(`schema`,o.SchemaSerializer),c.registerSerializer(`none`,s.NoneSerializer),e.Client=t.Client,e.MatchMakeError=t.MatchMakeError,Object.defineProperty(e,"ErrorCode",{enumerable:!0,get:function(){return n.ErrorCode}}),Object.defineProperty(e,"Protocol",{enumerable:!0,get:function(){return n.Protocol}}),e.Room=r.Room,e.Auth=i.Auth,e.ServerError=a.ServerError,e.SchemaSerializer=o.SchemaSerializer,e.getStateCallbacks=o.getStateCallbacks,e.registerSerializer=c.registerSerializer}))(),fp=`ws://localhost:2567`,pp=class{constructor(){this._client=new dp.Client(fp),this.room=null,this.onScoreUpdate=null,this.onKillFeed=null,this.onMatchOver=null,this.onMatchReset=null,this.onPlayerJoined=null,this.onPlayerLeft=null,this.onStateChange=null,this.onRoleChanged=null,this.onAfkKick=null,this.onTimeUpdate=null,this.onMmrUpdate=null,this.onChatMessage=null,this.onPing=null,this.onDamaged=null,this.onShot=null,this.onPosCorrect=null,this.onRankedResult=null,this._lastMoveAt=0,this._afkInterval=null}async joinMatch(e=`rifleman`,t=`Ranger`,{ranked:n=!1,ticket:r,party:i}={}){this.lastError=null;let a={role:e,name:t,ticket:r};n||(a.party=typeof i==`string`&&/^[A-Z0-9]{6}$/.test(i)?i:``);try{return this.room=await this._client.joinOrCreate(n?`ranked`:`tdm`,a),await new Promise(e=>{if(this.getLocalPlayer())return e();let t=setTimeout(e,3e3);this.room.onStateChange(()=>{this.getLocalPlayer()&&(clearTimeout(t),e())})}),this._bindListeners(),this._startAfkPing(),console.log(`[Net] Joined ${n?`Ranked`:`TDM`} room as ${e}`),this.room}catch(e){return this.lastError=e?.message??String(e),console.warn(`[Net] Could not connect to server — playing offline:`,e.message),null}}_bindListeners(){let e=this.room;(0,dp.getStateCallbacks)(e)(e.state).onChange(()=>{this.onStateChange?.(e.state),this.onScoreUpdate?.({teamAScore:e.state.teamAScore,teamBScore:e.state.teamBScore}),this.onTimeUpdate?.(e.state.timeLeft??0)}),e.onMessage(`kill_feed`,e=>this.onKillFeed?.(e)),e.onMessage(`match_over`,e=>this.onMatchOver?.(e)),e.onMessage(`match_reset`,()=>this.onMatchReset?.()),e.onMessage(`player_joined`,e=>this.onPlayerJoined?.(e)),e.onMessage(`player_left`,e=>this.onPlayerLeft?.(e)),e.onMessage(`role_changed`,e=>this.onRoleChanged?.(e)),e.onMessage(`role_unavailable`,()=>{}),e.onMessage(`mmr_update`,e=>this.onMmrUpdate?.(e)),e.onMessage(`chat_message`,e=>this.onChatMessage?.(e)),e.onMessage(`ping`,e=>this.onPing?.(e)),e.onMessage(`damaged`,e=>this.onDamaged?.(e)),e.onMessage(`shot`,e=>this.onShot?.(e)),e.onMessage(`pos_correct`,e=>this.onPosCorrect?.(e)),e.onMessage(`ranked_result`,e=>this.onRankedResult?.(e)),e.onMessage(`afk_kick`,()=>{this.onAfkKick?.(),this.disconnect()})}_startAfkPing(){clearInterval(this._afkInterval),this._afkInterval=setInterval(()=>{this.room?.send(`afk_ping`,{})},25e3)}sendKill(){this.room?.send(`kill`,{})}sendHit(e,t){e&&typeof t==`number`&&this.room?.send(`hit`,{targetId:e,damage:Math.floor(t)})}sendHeal(e,t){this.room?.send(`heal`,{targetId:e,amount:Math.floor(t??30)})}sendUltCharge(e){this.room?.send(`ult_charge`,{pct:Math.max(0,Math.min(100,Math.floor(e)))})}sendMove(e,t,n,r,i){if(!this.room)return;let a=performance.now();if(a-this._lastMoveAt<50)return;this._lastMoveAt=a;let o=e=>Math.round(e*100)/100;this.room.send(`move`,{x:o(e),y:o(t),z:o(n),yaw:o(r),crouch:!!i})}sendShot(e,t,n=``){this.room?.send(`shot`,{ox:e.x,oy:e.y,oz:e.z,dx:t.x,dy:t.y,dz:t.z,w:n})}sendDied(){this.room?.send(`died`,{})}sendSpawned(){this.room?.send(`spawned`,{}),this._lastMoveAt=0}getRemoteHumans(){return this.room?.state?.players?[...this.room.state.players.values()].filter(e=>!e.isBot&&e.id!==this.room.sessionId):[]}requestRole(e){this.room?.send(`request_role`,{role:e})}sendChat(e){typeof e==`string`&&e.trim()&&this.room?.send(`chat`,{text:e.slice(0,120)})}sendPing(e,t,n){[`enemy`,`help`,`go`,`defend`].includes(e)&&this.room?.send(`ping`,{type:e,x:t,z:n})}get teamAScore(){return this.room?.state?.teamAScore??0}get teamBScore(){return this.room?.state?.teamBScore??0}get timeLeft(){return this.room?this.room.state?.timeLeft??0:null}get phase(){return this.room?.state?.phase??`playing`}get matchId(){return this.room?.state?.matchId??null}getPlayers(){return this.room?.state?.players?[...this.room.state.players.values()]:[]}getLocalPlayer(){return this.room?.state?.players?.get(this.room.sessionId)??null}get localTeam(){return this.getLocalPlayer()?.team??null}disconnect(){clearInterval(this._afkInterval),this._afkInterval=null,this.room?.leave(),this.room=null}},mp={rifleman:{displayName:`Titan`,lore:`A decorated Moon Corps soldier who never backs down from a firefight.`,personality:`Confident`,hp:100,speedMult:1,weapon:`ranger_rifle`,abilityName:`Frag Grenade`,abilityCooldown:10,ultName:`Orbital Strike`,ultKillsNeeded:5},sniper:{displayName:`Luna`,lore:`A ghost operative who grew up on the dark side of the moon and sees everything.`,personality:`Calm`,hp:100,speedMult:.92,weapon:`moon_sniper`,abilityName:`Recon Pulse`,abilityCooldown:15,ultName:`Wallhack`,ultKillsNeeded:6},cqb:{displayName:`Apollo`,lore:`The fastest ranger alive — always first through the door and last to leave.`,personality:`Aggressive`,hp:100,speedMult:1.08,weapon:`moon_shotgun`,abilityName:`Adrenaline Shot`,abilityCooldown:12,ultName:`Overdrive`,ultKillsNeeded:5},tank:{displayName:`Eclipse`,lore:`A walking fortress who has shielded her squad through every battle on the moon.`,personality:`Stoic`,hp:300,speedMult:.75,weapon:`meteor_minigun`,abilityName:`Bubble Dome`,abilityCooldown:12,ultName:`Ground Slam`,ultKillsNeeded:8},healer:{displayName:`Meteor`,lore:`A field medic who believes every ranger deserves to make it home.`,personality:`Warm`,hp:100,speedMult:1,weapon:`star_gun`,abilityName:`Med Grenade`,abilityCooldown:14,ultName:`Mass Heal`,ultKillsNeeded:7},assault:{displayName:`Assault`,hp:100,speedMult:1,weapon:`moon_rifle`,abilityName:`Plasma Grenade`,abilityCooldown:12,ultName:`Fire Storm`,ultKillsNeeded:6},demolisher:{displayName:`Demolisher`,hp:275,speedMult:.8,weapon:`crater_maker`,abilityName:`Shockwave`,abilityCooldown:14,ultName:`Crater Bomb`,ultKillsNeeded:7},scout:{displayName:`Scout`,hp:80,speedMult:1.15,weapon:`moon_pistol`,abilityName:`Dash`,abilityCooldown:10,ultName:`Ghost Mode`,ultKillsNeeded:5},blade:{displayName:`Blade`,hp:100,speedMult:1.1,weapon:`space_knife`,abilityName:`Phase Shift`,abilityCooldown:11,ultName:`Shadow Strike`,ultKillsNeeded:4}},hp=[{role:`rifleman`,name:`Assault`,color:4033535,desc:`Fast and flexible. Leads the push.`,guns:[`ranger_rifle`,`moon_rifle`,`moon_sniper`,`eclipse_rifle`]},{role:`healer`,name:`Healer`,color:3135882,desc:`Keeps the squad on its feet.`,guns:[`star_gun`,`moon_pistol`,`lifeline_carbine`,`nebula_beam`]},{role:`tank`,name:`Tank`,color:16748334,desc:`Slow, tough, hard to move.`,guns:[`meteor_minigun`,`moon_shotgun`,`crater_maker`,`void_cannon`]}];function gp(e){return(hp.find(t=>t.role===e)??hp[0]).name}var _p=[`tank`,`healer`,`rifleman`,`rifleman`,`rifleman`];function vp(e){let t=[..._p];return t.splice(Math.max(0,t.indexOf(e)),1),t}var yp=()=>[..._p],bp=[`ranger_rifle_fire`,`moon_rifle_fire`,`star_gun_fire`,`moon_shotgun_fire`,`crater_maker_fire`,`meteor_minigun_fire`,`moon_sniper_fire`,`moon_pistol_fire`,`impact_body`,`impact_head`],xp={};async function Sp(e){let t=ot(`weapons`,e);if(!(!t||e in xp)){xp[e]=null;try{xp[e]=await kp().decodeAudioData(await(await fetch(t)).arrayBuffer())}catch{}}}var Cp={};function wp(e,t=1){let n=ot(`weapons`,e);if(!n)return!1;if(xp[e]){let n=kp(),r=n.createBufferSource(),i=n.createGain();return r.buffer=xp[e],i.gain.value=t,r.connect(i),i.connect(Op(n)),r.start(),!0}Sp(e);let r=Cp[e];return(!r||!r.paused)&&(r=new Audio(n),Cp[e]||(Cp[e]=r)),r.volume=Math.min(1,t*Ep),r.currentTime=0,r.play().catch(()=>{}),!0}var Tp=null,Ep=1,Dp=null;function Op(e){if(!Dp){let t=e.createGain(),n=e.createWaveShaper(),r=new Float32Array(4097);for(let e=0;e<r.length;e++){let t=(e/2048-1)*3,n=Math.abs(t);r[e]=Math.sign(t)*(n<.7?n:.7+.3*Math.tanh((n-.7)/.3))}t.gain.value=1/3,n.curve=r,Dp=e.createGain(),Dp.gain.value=Ep,Dp.connect(t),t.connect(n),n.connect(e.destination)}return Dp}function kp(){return Tp||=new(window.AudioContext||window.webkitAudioContext),Tp}function Ap(){Tp&&Tp.state===`suspended`&&Tp.resume()}function jp(e,t,n,r,i){let a=kp(),o=Math.ceil(a.sampleRate*e),s=a.createBuffer(1,o,a.sampleRate),c=s.getChannelData(0);for(let e=0;e<o;e++)c[e]=Math.random()*2-1;let l=a.createBufferSource();l.buffer=s;let u=a.createBiquadFilter();u.type=`lowpass`,u.frequency.setValueAtTime(t,a.currentTime),u.frequency.exponentialRampToValueAtTime(Math.max(n,20),a.currentTime+e);let d=a.createGain();d.gain.setValueAtTime(r,a.currentTime),d.gain.exponentialRampToValueAtTime(Math.max(i,1e-4),a.currentTime+e),l.connect(u),u.connect(d),d.connect(Op(a)),l.start()}function Mp(e,t,n){let r=kp(),i=r.createOscillator(),a=r.createGain();i.frequency.value=e,i.type=`sine`,a.gain.setValueAtTime(n,r.currentTime),a.gain.exponentialRampToValueAtTime(1e-4,r.currentTime+t),i.connect(a),a.connect(Op(r)),i.start(),i.stop(r.currentTime+t)}function Np(e,t,n,r,i){let a=kp(),o=a.createOscillator(),s=a.createGain();o.type=e,o.frequency.setValueAtTime(t,a.currentTime),o.frequency.exponentialRampToValueAtTime(Math.max(n,20),a.currentTime+r),s.gain.setValueAtTime(i,a.currentTime),s.gain.exponentialRampToValueAtTime(1e-4,a.currentTime+r),o.connect(s),s.connect(Op(a)),o.start(),o.stop(a.currentTime+r)}var Pp=null,Fp={resume:Ap,preload(){bp.forEach(Sp)},setVolume(e){Ep=Math.max(0,Math.min(1,e)),Dp&&Dp.gain.setTargetAtTime(Ep,Tp.currentTime,.05)},rifleShot(){Ap(),!wp(`ranger_rifle_fire`,.7)&&(jp(.14,5500,120,1,.001),jp(.04,1e4,3e3,.6,.001),Mp(95,.1,.45),Mp(480,.04,.18))},eclipseShot(){Ap(),Np(`triangle`,1500,260,.17,.5),Np(`sawtooth`,620,170,.12,.2),jp(.09,5200,900,.55,.001),Mp(110,.12,.6)},carbineShot(){Ap(),jp(.17,6500,300,1,.001),Np(`triangle`,900,300,.1,.3),Mp(120,.13,.65)},voidShot(){Ap(),Np(`sine`,420,38,.5,.9),Np(`triangle`,1300,120,.22,.3),jp(.2,2600,120,.8,.001)},hum(e,t){if(!Pp&&e<=0)return;let n=kp();if(!Pp){let e=n.createGain(),r=n.createBiquadFilter();e.gain.value=0,r.type=`lowpass`,r.frequency.value=1400;let i=[[`sawtooth`,1],[`sine`,2.01]].map(([e,i])=>{let a=n.createOscillator();return a.type=e,a.frequency.value=t*i,a.connect(r),a.start(),[a,i]});r.connect(e),e.connect(Op(n)),Pp={gain:e,osc:i}}if(Pp.gain.gain.setTargetAtTime(e*.34,n.currentTime,.025),e>0)for(let[e,r]of Pp.osc)e.frequency.setTargetAtTime(t*r,n.currentTime,.03);else{let e=Pp;Pp=null;for(let[t]of e.osc)t.stop(n.currentTime+.2);e.osc[0][0].onended=()=>e.gain.disconnect()}},moonRifleShot(){Ap(),!wp(`moon_rifle_fire`,1.8)&&(jp(.22,2400,60,1.4,.001),jp(.08,6e3,800,.5,.001),Mp(55,.18,.65),Mp(280,.06,.22))},starGunShot(){Ap(),!wp(`star_gun_fire`,.65)&&(Np(`sawtooth`,1200,400,.07,.2),jp(.05,9e3,4e3,.25,.001),Mp(650,.04,.15))},shotgunBlast(){Ap(),!wp(`moon_shotgun_fire`,2.5)&&(jp(.24,4e3,80,1.6,.001),jp(.12,1200,200,.9,.001),Mp(70,.15,.55),Mp(160,.08,.28))},craterBlast(){Ap(),!wp(`crater_maker_fire`,.9)&&(jp(.4,800,30,2,.001),jp(.18,2500,100,1.1,.001),Mp(35,.32,.85),Mp(70,.2,.5),Mp(140,.1,.25))},grenadeThrow(){Ap(),Mp(2400,.04,.16),jp(.16,1800,500,.22,.001)},grenadeBounce(e=1){Ap(),Mp(1150,.05,.22*e),Mp(620,.07,.16*e)},explosion(e=0){Ap();let t=1/(1+e/14);jp(1.1,2600*t+300,30,2.2*t,.001),jp(.12,7e3*t+400,300,1.4*t,.001),Np(`sine`,110,26,.7,1.3*t)},coverBreak(e=0){Ap();let t=1/(1+e/10);jp(.45,3200,160,.9*t,.001),Np(`triangle`,240,50,.3,.5*t)},minigunSpinUp(){Ap(),!wp(`meteor_minigun_spinup`,.75)&&(Np(`sawtooth`,110,620,.55,.25),Np(`square`,80,440,.55,.12))},minigunFire(){Ap(),!wp(`meteor_minigun_fire`,1.2)&&(jp(.07,3e3,350,.55,.001),Mp(130,.05,.28))},sniperCharge(){Ap(),!wp(`moon_sniper_charge`,.7)&&(Np(`sine`,280,1400,.35,.2),Np(`triangle`,200,900,.35,.12))},sniperCrack(){Ap(),!wp(`moon_sniper_fire`,.85)&&(jp(.08,12e3,3e3,1.3,.001),jp(.28,2200,50,.6,.001),Mp(180,.28,.4),Mp(360,.16,.22),Mp(90,.12,.55))},pistolPop(){Ap(),!wp(`moon_pistol_fire`,1.4)&&(jp(.09,7e3,600,.75,.001),jp(.04,12e3,4e3,.35,.001),Mp(220,.06,.3))},knifeSwing(){Ap(),!wp(`space_knife_swing`,.7)&&(Np(`sine`,900,180,.2,.15),Np(`sawtooth`,600,120,.2,.08),jp(.1,6e3,1e3,.12,.001))},knifeHit(){Ap(),jp(.05,1e4,2e3,.9,.001),Np(`sawtooth`,800,100,.18,.2),Mp(580,.08,.28)},gunshot(){Ap(),jp(.18,3500,80,1.2,.001),jp(.06,8e3,2e3,.7,.001),Mp(80,.12,.5)},hitBody(){Ap(),!wp(`impact_body`,.6)&&(jp(.06,3e3,800,.35,.001),Mp(320,.05,.2))},hitHead(){Ap(),!wp(`impact_head`,.7)&&(jp(.07,5e3,1200,.55,.001),Mp(680,.06,.35),Mp(340,.08,.2))},hitMarker(){Ap(),jp(.025,9e3,5e3,.28,.001),Mp(1800,.03,.12)},hitMarkerHead(){Ap(),Mp(2600,.12,.2),Mp(3900,.08,.1),jp(.02,12e3,7e3,.22,.001)},killConfirm(e=!1){Ap(),Mp(90,.16,.55),jp(.05,2500,400,.4,.001),Np(`triangle`,520,e?1560:1040,.14,.16)},dryFire(){Ap(),Mp(900,.04,.15),Mp(600,.03,.1)},reload(){Ap(),!wp(`ranger_rifle_reload`,.65)&&(jp(.04,6e3,3e3,.3,.001),Mp(420,.05,.18))},reloadEnergy(){Ap(),!wp(`ranger_rifle_reload`,.6)&&(jp(.03,9e3,4e3,.25,.001),Mp(580,.04,.18),setTimeout(()=>{Ap(),jp(.04,4e3,2e3,.22,.001),Mp(320,.05,.14)},180))},incomingShot(){Ap(),jp(.1,1800,200,.18,.001)},healthPickup(){Ap(),Mp(520,.1,.28),setTimeout(()=>{Ap(),Mp(780,.1,.2)},80)}},Ip={lifeline_carbine:2e3,eclipse_rifle:3e3,nebula_beam:3e3,void_cannon:4e3},Lp=[{id:`trait_dash`,name:`Dash`,price:1e3,cooldown:10,desc:`An 8 metre burst the way you are moving`},{id:`trait_adrenaline`,name:`Adrenaline Shot`,price:1e3,cooldown:18,desc:`+50 shield that fades over 6 seconds`},{id:`trait_frag`,name:`Frag Grenade`,price:1500,cooldown:16,desc:`A bouncing grenade, for any class`},{id:`trait_shockwave`,name:`Shockwave`,price:1500,cooldown:18,desc:`Hurts and pushes back enemies within 6 metres`},{id:`trait_phase`,name:`Phase Shift`,price:2e3,cooldown:20,desc:`Nothing can hurt you for 1.5 seconds`},{id:`trait_ghost`,name:`Ghost Mode`,price:2500,cooldown:40,desc:`Enemies lose sight of you for 6 seconds`}],Rp={rare:{name:`Rare`,price:500,color:`#5b9dff`},epic:{name:`Epic`,price:1200,color:`#c07bff`},legendary:{name:`Legendary`,price:2500,color:`#ffb02e`}},zp={ranger_rifle:{rare:[`Void Purple`,4460902,11141375],epic:[`Carbon Ice`,1778736,10479871],legendary:[`Solar Flare`,8006144,16746496]},moon_rifle:{rare:[`Acid Green`,1849884,4521728],epic:[`Deep Sea`,407114,57552],legendary:[`Magma Forge`,5903365,16726528]},moon_sniper:{rare:[`Ghost White`,13421789,16777215],epic:[`Sun Shot`,7031296,16763904],legendary:[`Dark Matter`,657948,8913151]},eclipse_rifle:{rare:[`Coral Reef`,8007482,16747110],epic:[`Toxic Bloom`,2050578,10354432],legendary:[`Total Eclipse`,526348,16761405]},star_gun:{rare:[`Arctic White`,11189196,15658751],epic:[`Aurora`,870972,6750122],legendary:[`Supernova`,6962176,16755200]},moon_pistol:{rare:[`Rose Gold`,10114400,16746649],epic:[`Night Market`,2756688,16727504],legendary:[`Quantum`,12362,65484]},lifeline_carbine:{rare:[`Field Mint`,3107669,8257486],epic:[`Heartbeat`,5902114,16730734],legendary:[`First Light`,11569722,16773288]},nebula_beam:{rare:[`Blue Giant`,1194618,6732031],epic:[`Ember Cloud`,6956048,16742958],legendary:[`Pulsar`,12896736,16735472]},meteor_minigun:{rare:[`Storm Grey`,4874101,8965375],epic:[`Volcano`,4852742,16723968],legendary:[`Sun Eater`,3803733,16729343]},moon_shotgun:{rare:[`Midnight Black`,1118481,48127],epic:[`Acid Rain`,2900488,11206400],legendary:[`Blood Moon`,5570591,16711782]},crater_maker:{rare:[`Toxic Yellow`,5919232,14548736],epic:[`Glacier`,4025734,11071743],legendary:[`Inferno`,6687232,16722432]},void_cannon:{rare:[`Moss`,3493919,10936410],epic:[`Ice Core`,2776970,9101311],legendary:[`Black Star`,394760,16726843]}},Bp=e=>Object.entries(zp[e]??{}).map(([t,[n,r,i]])=>({id:`${e}_${t}`,tier:Rp[t].name,name:n,price:Rp[t].price,color:Rp[t].color,body:r,emissive:i}));function Vp(e){return e.startsWith(`gun_`)?Ip[e.slice(4)]??0:e.startsWith(`trait_`)?Lp.find(t=>t.id===e)?.price??0:Rp[e.slice(e.lastIndexOf(`_`)+1)]?.price??0}var Hp=`mr_equipped_v1`;function Up(){try{let e=JSON.parse(localStorage.getItem(Hp)||`null`);if(e&&typeof e==`object`)return{skins:e.skins&&typeof e.skins==`object`?e.skins:{},trait:e.trait??null}}catch{}return{skins:{},trait:null}}var Wp=class{constructor(){this._on=Up(),this._listeners=new Set}owns(){return!0}ownsGun(e){return this.owns(`gun_${e}`)}skins(e){return Bp(e)}skin(e){let t=this._on.skins[e];return t&&this.owns(t)?this.skins(e).find(e=>e.id===t)??null:null}setSkin(e,t){return t&&(!this.owns(t)||!this.skins(e).some(e=>e.id===t))?!1:(this._on.skins[e]=t||null,this._save(),!0)}trait(){return this._on.trait&&this.owns(this._on.trait)?Lp.find(e=>e.id===this._on.trait)??null:null}setTrait(e){return e&&!(Lp.some(t=>t.id===e)&&this.owns(e))?!1:(this._on.trait=e||null,this._save(),!0)}onChange(e){return this._listeners.add(e),()=>this._listeners.delete(e)}_changed(){for(let e of this._listeners)e()}_save(){try{localStorage.setItem(Hp,JSON.stringify(this._on))}catch{}this._changed()}},Gp=`https://solquicks-points.solquicks-45c.workers.dev`,Kp=`http://localhost:8787`,qp=/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(Kp)?Gp:Kp,Jp=`fox_session`,Yp=`mr_wallet_pick`;function Xp(){try{let e=JSON.parse(localStorage.getItem(Jp)||`null`);return!e||!e.token||!e.wallet||!(e.expires>Date.now())?null:e}catch{return null}}function Zp(e){let t=``;for(let n of new Uint8Array(e))t+=String.fromCharCode(n);return btoa(t)}var Qp=new class{constructor(){this._session=Xp(),this._entry=null,this.list=[]}get publicKey(){return this._session?.wallet??null}get isConnected(){return!!this._session}getSession(){return this._session?.token??null}get rememberedPick(){try{return localStorage.getItem(Yp)}catch{return null}}forgetPick(){try{localStorage.removeItem(Yp)}catch{}}discover(){let e=[],t=(...t)=>{for(let n of t)n?.features?.[`standard:connect`]&&(n.chains||[]).some(e=>String(e).startsWith(`solana`))&&e.push({kind:`standard`,name:n.name,icon:n.icon,w:n})};try{window.addEventListener(`wallet-standard:register-wallet`,e=>{try{e.detail({register:t})}catch{}}),window.dispatchEvent(new CustomEvent(`wallet-standard:app-ready`,{detail:{register:t}}))}catch{}let n=new Set(e.map(e=>e.name));for(let[t,r]of[[`Solflare`,window.solflare],[`Backpack`,window.backpack],[`Glow`,window.glow],[`Jupiter`,window.jupiter]])r&&typeof r.connect==`function`&&!n.has(t)&&(n.add(t),e.push({kind:`injected`,name:t,icon:r.icon||null,w:r}));let r=window.solana;if(r&&typeof r.connect==`function`&&!e.some(e=>e.w===r)){let t=r.name||r.isSolflare&&`Solflare`||r.isBackpack&&`Backpack`||null;(t||r.icon)&&e.push({kind:`injected`,name:t||`Browser wallet`,icon:r.icon||null,w:r})}return this.list=e,e}async connect(e){if(!e)throw Error(`Choose a wallet first.`);let t;if(e.kind===`standard`){let n=(await e.w.features[`standard:connect`].connect())?.accounts?.[0]??e.w.accounts?.[0];if(!n)throw Error(`The wallet did not share an account.`);e.account=n,t=n.address}else if(t=((await e.w.connect())?.publicKey??e.w.publicKey)?.toString(),!t)throw Error(`The wallet did not share an account.`);this._entry=e;try{localStorage.setItem(Yp,e.name)}catch{}return await this._signIn(e,t),t}async _signMessage(e,t){let n=new TextEncoder().encode(t);if(e.kind===`standard`){let t=e.w.features[`solana:signMessage`];if(!t)throw Error(`This wallet cannot sign messages.`);return(await t.signMessage({account:e.account,message:n}))[0].signature}let r=await e.w.signMessage(n,`utf8`);return r.signature??r}async _signIn(e,t){let n=await this._post(`/api/nonce`,{wallet:t});if(!n?.message||!n?.nonce)throw Error(`Could not start sign-in. Try again in a moment.`);let r=Zp(await this._signMessage(e,n.message)),i=await this._post(`/api/session`,{wallet:t,nonce:n.nonce,signature:r});if(!i?.token)throw Error(`Sign-in was not accepted.`);this._session={token:i.token,expires:i.expires,wallet:t};try{localStorage.setItem(Jp,JSON.stringify(this._session))}catch{}}async _post(e,t){try{let n=await fetch(`${qp}${e}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)});return n.ok?n.json():null}catch{return null}}async disconnect(){try{await this._entry?.w?.disconnect?.()}catch{}this._entry=null,this._session=null;try{localStorage.removeItem(Jp)}catch{}}async api(e,{method:t=`GET`,body:n}={}){let r=this.getSession();if(!r)return{ok:!1,status:401,data:{error:`not signed in`}};try{let i=await fetch(`${qp}${e}`,{method:t,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${r}`},body:n===void 0?void 0:JSON.stringify(n)}),a=await i.json().catch(()=>({}));if(i.status===401){this._session=null;try{localStorage.removeItem(Jp)}catch{}}return{ok:i.ok,status:i.status,data:a}}catch{return{ok:!1,status:0,data:{error:`Server unreachable. Try again.`}}}}},$p=`mr_unlocks_v1`,X=new class extends Wp{constructor(){super(),this.points=null,this._items=new Set,this._holder=null;try{let e=JSON.parse(localStorage.getItem($p)||`null`);e?.wallet&&e.wallet===Qp.publicKey&&Array.isArray(e.items)&&(this._items=new Set(e.items))}catch{}}owns(e){return e.endsWith(`_holder`)?!!this._holder&&this._holder===Qp.publicKey:Vp(e)===0||Qp.isConnected&&this._items.has(e)}skins(e){return[...Bp(e),{id:`${e}_holder`,tier:`Holder`,name:`Ranger Elite`,price:0,color:`#00e6c3`,body:872266,emissive:65484}]}setHolder(e){this._holder=e,this._changed()}lockedText(e){return e.endsWith(`_holder`)?`Moon Ranger holders`:`${Vp(e).toLocaleString(`en-US`)} Fox Points`}async refresh(){let e=Qp.publicKey;if(!e){this.points=null,this._items=new Set,this._changed();return}let t=await Qp.api(`/api/game/shop/owned`);Qp.publicKey===e?(t.ok&&(this.points=t.data.points??0,this._items=new Set(t.data.items??[]),this._cache(e)),this._changed()):Qp.isConnected||(this.points=null,this._changed())}async buy(e,t){if(this.owns(e))return{ok:!0,text:`${t} is already yours.`};let n=Qp.publicKey;if(!n)return{ok:!1,text:`Sign in with your wallet in the main menu to spend Fox Points.`};let r=await Qp.api(`/api/game/shop/purchase`,{method:`POST`,body:{item_id:e}});return r.ok||r.data?.error===`already_owned`?(Qp.publicKey===n&&(this._items.add(e),typeof r.data?.points==`number`&&(this.points=r.data.points),this._cache(n),this._changed()),{ok:!0,text:r.ok?`${t} unlocked.`:`${t} is already yours.`}):r.data?.error===`not_enough_points`?(this.points=r.data.points??this.points,this._changed(),{ok:!1,text:`${t} costs ${Vp(e).toLocaleString(`en-US`)} Fox Points and you have ${(this.points??0).toLocaleString(`en-US`)}. Points still in review cannot be spent yet.`}):r.status===401?(this._changed(),{ok:!1,text:`Your sign-in expired. Sign in again from the main menu.`}):(await this.refresh(),this.owns(e)?{ok:!0,text:`${t} unlocked.`}:{ok:!1,text:`That did not go through. Check your balance, then try again.`})}_cache(e){try{localStorage.setItem($p,JSON.stringify({wallet:e,items:[...this._items]}))}catch{}}},em=`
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
`,tm=null,nm=null;function rm(){if(tm)return;let e=document.createElement(`style`);e.textContent=em,document.head.appendChild(e),tm=document.createElement(`div`),tm.id=`skin-selector`,document.body.appendChild(tm)}var im=e=>`#${e.toString(16).padStart(6,`0`)}`;function am(e,t,n){rm(),nm=n;let r=()=>{let n=X.skin(e),i=document.createElement(`h3`);i.textContent=`Gun skins`;let a=[null,...X.skins(e)].map(i=>{let a=!i||X.owns(i.id),o=document.createElement(`button`);o.className=`skin-card`+((n?.id??null)===(i?.id??null)?` active`:``),o.disabled=!a;let s=document.createElement(`span`);s.className=`skin-swatch`,s.style.background=i?`linear-gradient(135deg, ${im(i.body)} 50%, ${im(i.emissive)} 50%)`:`linear-gradient(135deg, #3a465e 50%, #9fc4ff 50%)`;let c=document.createElement(`span`);c.className=`skin-name`,c.textContent=i?.name??`Standard`;let l=document.createElement(`span`);return l.className=`skin-tier`,l.style.color=i?.color??`#9fb4dc`,l.textContent=a?i?.tier??`Free`:X.lockedText(i.id),o.append(s,c,l),o.addEventListener(`click`,()=>{X.setSkin(e,i?.id??null)&&(t?.(X.skin(e)),r())}),o}),o=document.createElement(`button`);o.id=`skin-close`,o.textContent=`Close`,o.addEventListener(`click`,om),tm.replaceChildren(i,...a,o)};r(),tm.classList.add(`visible`)}function om(){tm?.classList.remove(`visible`),nm?.()}function sm(){return tm?.classList.contains(`visible`)??!1}var cm={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},lm=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},um=new Pe(-1,1,1,-1,0,1),dm=new class extends ft{constructor(){super(),this.setAttribute(`position`,new ye([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new ye([0,2,0,0,2,0],2))}},fm=class{constructor(e){this._mesh=new R(dm,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,um)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},pm=class extends lm{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof ae?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=w.clone(e.uniforms),this.material=new ae({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new fm(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},mm=class extends lm{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},hm=class extends lm{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},gm=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new Te);this._width=n.width,this._height=n.height,t=new Ct(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ee}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new pm(cm),this.copyPass.material.blending=0,this.timer=new A}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}mm!==void 0&&(r instanceof mm?n=!0:r instanceof hm&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new Te);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},_m=class extends lm{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new B}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},vm={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new B(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`},ym=class e extends lm{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new Te(256,256):new Te(e.x,e.y),this.clearColor=new B(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Ct(i,a,{type:ee,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new Ct(i,a,{type:ee,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new Ct(i,a,{type:ee,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=vm;this.highPassUniforms=w.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ae({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new Te(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=w.clone(cm.uniforms),this.blendMaterial=new ae({uniforms:this.copyUniforms,vertexShader:cm.vertexShader,fragmentShader:cm.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new B,this._oldClearAlpha=1,this._basic=new z,this._fsQuad=new fm(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new Te(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new ae({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new Te(.5,.5)},direction:{value:new Te(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new ae({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};ym.BlurDirectionX=new Te(1,0),ym.BlurDirectionY=new Te(0,1);var bm={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},xm=class extends lm{constructor(){super(),this.isOutputPass=!0,this.uniforms=w.clone(bm.uniforms),this.material=new pt({name:bm.name,uniforms:this.uniforms,vertexShader:bm.vertexShader,fragmentShader:bm.fragmentShader}),this._fsQuad=new fm(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},fe.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Sm=class extends p{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new P;e.deleteAttribute(`uv`);let t=new at({side:1}),n=new at,r=new ge(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new R(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new Se(e,n,6),o=new Ft;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new R(e,Cm(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new R(e,Cm(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new R(e,Cm(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new R(e,Cm(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new R(e,Cm(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new R(e,Cm(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Cm(e){return new ht({color:0,emissive:16777215,emissiveIntensity:e})}var wm=class{constructor(e,t,n){this.renderer=e,e.toneMapping=4,e.toneMappingExposure=.85,e.outputColorSpace=he;let r=new ln(e);t.environment=r.fromScene(new Sm,.04).texture,t.environmentIntensity=.25,r.dispose();let i=window.innerWidth,a=window.innerHeight;this.composer=new gm(e),this.composer.addPass(new _m(t,n)),this.bloom=new ym(new Te(i/2,a/2),.38,.22,.92),this.composer.addPass(this.bloom),this.composer.addPass(new xm),this.quality=2,this.autoScale=1,this._ratio=e.getPixelRatio(),this._time=this._frames=this._slow=0}setSize(e,t){this.composer.setSize(e,t),this.bloom.resolution.set(e/2,t/2)}renderView(e,t,n){let r=this.composer.passes[0],i=[r.scene,r.camera];r.scene=e,r.camera=t,this.quality>=2?this.composer.render(n):this.renderer.render(e,t),[r.scene,r.camera]=i}render(e){this._govern(e),this.quality>=2?this.composer.render(e):this.renderer.render(this.composer.passes[0].scene,this.composer.passes[0].camera)}setPixelRatio(e){this._ratio=e,this._applyRatio()}_applyRatio(){let e=this._ratio*this.autoScale;this.renderer.setPixelRatio(e),this.composer.setPixelRatio(e)}_govern(e){if(this._time+=e,this._frames++,this._time<1)return;let t=this._frames/this._time;if(this._time=this._frames=0,this._slow=t<50?this._slow+1:0,!(this._slow<2)){if(this._slow=0,this.autoScale>.6)this.autoScale=Math.max(.6,this.autoScale-.13),this._applyRatio();else if(this.quality>0)this.quality--,this.quality===0&&(this.renderer.shadowMap.enabled=!1);else return;console.info(`[PostFX] ${Math.round(t)} fps: sharpness ${this.autoScale.toFixed(2)}, quality ${this.quality}`)}}},Tm=n({FoxAnimator:()=>Um}),Em=new N(0,0,1),Dm=new N(1,0,0),Om=new N(0,1,0),km=new M,Am=new M,jm=new M,Mm=2,Nm=4.2,Pm=.35,Fm=.25,Im=.12,Lm=.08,Rm=[`forward`,`forward_left`,`left`,`backward_left`,`backward`,`backward_right`,`right`,`forward_right`],zm=/^(jump_up|jump_down|turn_90_|crouching_turn_90_|death_)/,Bm=null;function Vm(){return Bm||=vt(`animations`,`animations`).then(e=>{if(!e)throw Error(`assets/animations/animations.glb missing`);return new Map(e.animations.map(e=>[e.name,e]))}),Bm}function Hm(e,t){return Rm[(Math.round(Math.atan2(e,t)/(Math.PI/4))+8)%8]}var Um=class{constructor(e,{onTurnComplete:t}={}){this._model=e,this._mixer=new Fe(e),this._clips=null,this._actions=new Map,this._current=null,this._oneShot=null,this._dead=!1,this._airborne=!1,this._turnSign=0,this._onTurnComplete=t??null,this._input={vx:0,vz:0,crouch:!1,aiming:!1,airborne:!1,vy:0},this._bones={},e.traverse(e=>{e.name&&e.name.startsWith(`mixamorig`)&&(this._bones[e.name]=e)}),this._bindQ={};for(let[e,t]of Object.entries(this._bones))this._bindQ[e]=t.quaternion.clone();this._applyBootstrapPose(),this._mixer.addEventListener(`finished`,e=>this._onFinished(e.action.getClip().name)),Vm().then(e=>{this._clips=e,!this._dead&&this._fadeTo(this._chooseGroundClip(),0)}).catch(e=>console.warn(`[FoxAnimator]`,e.message))}setInput(e){Object.assign(this._input,e)}get isTurning(){return this._turnSign!==0}get isLoaded(){return!!this._clips}playTurn(e){if(!this._clips||this._dead||this._oneShot||this._airborne)return!1;let t=`${this._input.crouch?`crouching_`:``}turn_90_${e>0?`left`:`right`}`;return this._clips.has(t)?(this._turnSign=e>0?1:-1,this._playOneShot(t,Im),!0):!1}playDeath({headshot:e=!1,from:t=`front`,crouching:n=!1}={}){if(this._dead)return;this._dead=!0,this._turnSign=0;let r;r=e?t===`back`?[`death_from_back_headshot`]:n?[`death_crouching_headshot_front`,`death_from_front_headshot`]:[`death_from_front_headshot`]:t===`back`?[`death_from_the_back`]:t===`right`?[`death_from_right`]:t===`left`?[`death_from_the_front`,`death_from_the_back`]:[`death_from_the_front`,`death_from_right`];let i=r[Math.floor(Math.random()*r.length)],a=()=>this._playOneShot(i,Lm);this._clips?a():Vm().then(a)}reset(){this._dead=!1,this._oneShot=null,this._turnSign=0,this._airborne=!1,this._mixer.stopAllAction(),this._current=null,this._applyBootstrapPose(),this._clips&&this._fadeTo(this._chooseGroundClip(),0)}triggerShoot(){this._aimHold=1.2}update(e){this._clips?(this._aimHold>0&&(this._aimHold-=e),this._dead||this._chooseClip(),this._mixer.update(e)):this._bootstrapIdle(e)}_chooseClip(){let e=this._input,t=Math.hypot(e.vx,e.vz);if(e.airborne)this._airborne?this._oneShot!==`jump_up`&&this._fadeTo(`jump_loop`,Im):(this._airborne=!0,this._turnSign=0,this._playOneShot(`jump_up`,Im));else{if(this._airborne){if(this._airborne=!1,t<Pm){this._playOneShot(`jump_down`,Im);return}this._oneShot=null}if(this._oneShot){if(t<Pm)return;this._oneShot.includes(`turn_90`)&&this._cancelTurn(),this._oneShot=null}this._fadeTo(this._chooseGroundClip(),Fm)}}_chooseGroundClip(){let e=this._input,t=Math.hypot(e.vx,e.vz),n=e.aiming||this._aimHold>0;if(t<Pm)return e.crouch?n?`idle_crouching_aiming`:`idle_crouching`:n?`idle_aiming`:`idle`;let r=Hm(e.vx,e.vz);return e.crouch?`walk_crouching_${r}`:`${t<=Mm?`walk`:t<=Nm?`run`:`sprint`}_${r}`}_action(e){let t=this._actions.get(e);if(t)return t;let n=this._clips.get(e);return n?(t=this._mixer.clipAction(n),zm.test(e)&&(t.setLoop(dt,1),t.clampWhenFinished=!0),this._actions.set(e,t),t):null}_fadeTo(e,t){if(e===this._current)return;let n=this._action(e);if(!n)return;let r=this._current?this._action(this._current):null;n.reset().setEffectiveTimeScale(1).setEffectiveWeight(1),r&&!zm.test(this._current)&&!zm.test(e)&&!e.startsWith(`idle`)&&!this._current.startsWith(`idle`)&&(n.time=r.time/r.getClip().duration*n.getClip().duration),n.play(),r&&t>0?r.crossFadeTo(n,t,!1):r&&r.stop(),this._current=e}_playOneShot(e,t){this._oneShot=e,this._current=null;let n=this._lastPlaying(),r=this._action(e);r?(r.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play(),n&&n!==r&&n.crossFadeTo(r,t,!1),this._current=e):this._oneShot=null}_lastPlaying(){for(let e of this._actions.values())if(e.isRunning()&&e.getEffectiveWeight()>.5)return e;return null}_onFinished(e){if(!(this._dead||e!==this._oneShot)){if(e.includes(`turn_90`)){let e=this._turnSign;this._turnSign=0,this._oneShot=null,this._onTurnComplete?.(e*Math.PI/2),this._mixer.stopAllAction(),this._current=null,this._fadeTo(this._chooseGroundClip(),0)}else e===`jump_up`?(this._oneShot=null,this._fadeTo(`jump_loop`,Im)):(this._oneShot=null,this._fadeTo(this._chooseGroundClip(),Fm))}}_cancelTurn(){this._turnSign=0}_applyBootstrapPose(){for(let[e,t]of Object.entries(this._bindQ))this._bones[e].quaternion.copy(t);this._rotateInModelSpace(`mixamorigLeftArm`,Em,-1.15),this._rotateInModelSpace(`mixamorigRightArm`,Em,1.15)}_bootstrapIdle(e){this._t=(this._t??0)+e,this._applyBootstrapPose(),this._rotateInModelSpace(`mixamorigSpine`,Dm,Math.sin(this._t*1.2)*.02),this._rotateInModelSpace(`mixamorigHead`,Om,Math.sin(this._t*.45)*.06)}_rotateInModelSpace(e,t,n){let r=this._bones[e];if(!r)return;this._model.updateMatrixWorld(!0);let i=this._model.getWorldQuaternion(km),a=r.parent.getWorldQuaternion(Am),o=jm.setFromAxisAngle(t,n).premultiply(i).multiply(i.clone().invert()),s=a.clone().invert().multiply(o).multiply(a);r.quaternion.premultiply(s)}},Wm=32,Gm=3.7,Km=2.75,qm=new N(0,1.18,0),Jm=792112,Ym=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),Xm=e=>1-(1-e)**3,Zm=class{constructor({renderer:e,postfx:t,environment:n,area:r,makeGun:i,reducedMotion:a}){Object.assign(this,{renderer:e,postfx:t,area:r,makeGun:i,reducedMotion:a}),this.scene=new p,this.scene.background=new B(197903),this.scene.environment=n,this.scene.environmentIntensity=.3,this.camera=new pe(Wm,1,.1,400),this._accent=new B(4033535),this._target=this._accent.clone(),this._guns=new Map,this._time=0,this._gunIn=1,this._hop=0,this._mouse={x:0,y:0,sx:0,sy:0},this._onMouse=e=>{this._mouse.x=e.clientX/innerWidth-.5,this._mouse.y=e.clientY/innerHeight-.5},addEventListener(`pointermove`,this._onMouse),this._buildHangar(),this.gunSpot=new x,this.gunSpot.position.set(.98,1.28,.25),this.foxSpot=new x,this.foxSpot.position.set(-.62,.12,0),this.scene.add(this.gunSpot,this.foxSpot),this._loadFox(),this._last=performance.now(),this._frame=this._frame.bind(this),this._raf=requestAnimationFrame(this._frame)}_buildHangar(){let{scene:e}=this;this._glow=new z({color:this._accent});let t=new z({color:2845951}),n=new at({color:1449267,roughness:.42,metalness:.75}),r=new at({color:2568527,roughness:.5,metalness:.6}),i=(t,n,r,i,a)=>{let o=new R(t,n);return o.position.set(r,i,a),e.add(o),o};i(new P(40,.2,26),n,0,-.1,-6);for(let e=-9;e<=9;e++)i(new P(.02,.01,24),r,e*1.6,.005,-6);for(let e=0;e<12;e++)i(new P(32,.01,.02),r,0,.005,4-e*1.6);i(new f(1.95,2.1,.12,64),r,0,.06,0);for(let[e,n,r]of[[1.97,.016,this._glow],[1.45,.007,t]]){let t=i(new de(e,n,8,96),r,0,.125,0);t.rotation.x=Math.PI/2}this._dial=i(new Ne(1.56,1.62,72,1,0,Math.PI*1.35),new z({color:this._accent,transparent:!0,opacity:.6,side:2}),0,.128,0),this._dial.rotation.x=-Math.PI/2,this._dial.material.color=this._glow.color;for(let e=0;e<4;e++){let a=-2.5-e*3.6;for(let o of[-1,1])i(new P(.7,7,.7),r,o*6.4,3.5,a),i(new P(.06,5.6,.06),e%2?t:this._glow,o*6.02,3.1,a+.36),i(new P(.4,5.4,3),n,o*6.7,3,a-1.8);i(new P(13.5,.6,.7),r,0,6.6,a),i(new P(5,.05,.1),t,0,6.27,a+.2)}let a=i(new j(16,48,32),new at({map:nh(),color:9411517,roughness:1,metalness:0,envMapIntensity:0}),13,13,-95);a.rotation.set(.3,.6,0),this._moon=a,this._stars=this._points(700,.35,13623551,()=>[(Math.random()-.5)*220,Math.random()*90-20,-110-Math.random()*60]),this._dust=this._points(90,.018,12375295,()=>[(Math.random()-.5)*7,Math.random()*3.6,(Math.random()-.5)*5]),e.add(new gt(10336511,1053471,.45));let o=new oe(16773597,1.15);o.position.set(-2.5,4,5),e.add(o),this._rim=new oe(this._accent,2.6),this._rim.position.set(3.5,2.6,-4),e.add(this._rim);let s=new oe(7314431,1.3);s.position.set(-4,2,-3),e.add(s);let c=i(new Dt(.62,32),new z({map:th(),transparent:!0,depthWrite:!1}),-.62,.131,0);c.rotation.x=-Math.PI/2}_points(e,t,n,r){let i=new Float32Array(e*3);for(let t=0;t<e;t++)i.set(r(),t*3);let a=new ft;a.setAttribute(`position`,new F(i,3));let o=new _(a,new m({size:t,color:n,transparent:!0,opacity:.7,depthWrite:!1}));return this.scene.add(o),o}async _loadFox(){let e=await Ye();if(!e||this._disposed)return;let t=Rt(e.scene);t.getObjectByName(`Sun`)?.removeFromParent(),t.updateMatrixWorld(!0),t.traverse(e=>{e.isSkinnedMesh&&e.skeleton.pose()}),t.updateMatrixWorld(!0);let n=new Tt().setFromObject(t,!0),r=2/(n.max.y-n.min.y||1);t.scale.setScalar(r),t.position.y=-n.min.y*r,t.traverse(e=>{if(!e.isMesh)return;e.frustumCulled=!1,e.castShadow=e.receiveShadow=!1;let t=e.material?.name??``;/shirt/i.test(t)?e.material=Uo(e.material,this._accent):/headband/i.test(t)&&(e.material=e.material.clone(),e.material.color=this._accent)}),this._suit=t,this.foxSpot.add(t),this._fox=new Um(t)}_gun(e){if(this._guns.has(e))return this._guns.get(e);let t=new pe,n=this.makeGun(e,t),r=new x;if(n.view){n.view.update(0,{ads:0,ammo:n.ammo,mag:n.magSize}),n.view.model.hands?.forEach(e=>{e.visible=!1});let e=n.view.model.kit.root;e.rotation.set(0,0,0),r.add(e),n.view.flashes.forEach(e=>{e.visible=!1})}else{let e=new x;e.add(...t.children.filter(e=>!e.isLight)),e.rotation.y=-Math.PI/2,r.add(e)}r.traverse(e=>{e.isLight&&(e.visible=!1)}),r.updateMatrixWorld(!0);let i=new Tt;r.traverse(e=>{e.isMesh&&$m(e,r)&&i.expandByObject(e)});let a=i.getSize(new N),o=i.getCenter(new N),s=new x;r.position.copy(o).negate(),s.add(r);let c={pivot:s,model:n.view?.model,scale:Math.min(1.5/a.x,.75/a.y),size:a};return this._guns.set(e,c),c}setSkin(e,t){this._gun(e).model?.applySkin(t)}picture(e,t=null,n=300,r=120){let{renderer:i}=this,{pivot:a,size:o,model:s}=this._gun(e),c=s?.skin??null;s?.applySkin(t);let l=new p;l.background=new B(Jm),l.environment=this.scene.environment,l.environmentIntensity=.9;let u=new oe(16777215,3.2);u.position.set(.5,2,3);let d=new oe(8368383,3);d.position.set(-2,1.5,-2);let f=a.parent,m=[a.scale.x,a.rotation.y,a.rotation.x];a.scale.setScalar(1),a.rotation.set(.06,-.16,0),a.position.y=0,l.add(a,u,d,new gt(12571391,2107456,1.4));let h=new pe(12,n/r,.01,50),g=Math.max(o.y*1.25,o.x*1.12*r/n);h.position.z=g/2/Math.tan(6*Math.PI/180)+o.z,Gs(56);let _=i.getPixelRatio(),v=Math.min(2,i.domElement.width/n,i.domElement.height/r);i.setViewport(0,0,n*v/_,r*v/_),i.render(l,h);let y=document.createElement(`canvas`);return y.width=Math.floor(n*v),y.height=Math.floor(r*v),y.getContext(`2d`).drawImage(i.domElement,0,i.domElement.height-r*v,n*v,r*v,0,0,n*v,r*v),i.setViewport(0,0,innerWidth,innerHeight),s?.applySkin(c),a.removeFromParent(),f&&(f.add(a),a.scale.setScalar(m[0]),a.rotation.set(m[2],m[1],0)),y}showClass({color:e,role:t}){this._target.set(e),this._foxScale=t===`tank`?1.1:t===`healer`?.95:1,this._hop=.45}showGun(e){let t=this._gun(e);this._shown!==t&&(this._shown?.pivot.removeFromParent(),this._shown=t,this.gunSpot.add(t.pivot),this._gunIn=0)}_frame(e){if(this._disposed)return;this._raf=requestAnimationFrame(this._frame);let t=Math.min(.05,(e-this._last)/1e3);this._last=e;let n=+!this.reducedMotion();this._time+=t;let r=this._time;if(this._accent.lerp(this._target,1-Math.exp(-6*t)),this._glow.color.copy(this._accent),this._rim.color.copy(this._accent),this._dial.rotation.z+=t*.25*n,this._stars.rotation.z+=t*.0025*n,this._moon.rotation.y+=t*.01*n,this._dust.position.y=Math.sin(r*.25)*.2*n,this._dust.rotation.y+=t*.02*n,this._hop=Math.max(0,this._hop-t),this._fox){let e=n*Math.sin(this._hop/.45*Math.PI)*.28;this.foxSpot.position.y=.12+e,this._fox.setInput({vx:0,vz:0,aiming:!1,airborne:e>.03,vy:this._hop>.22?2:-2}),this._fox.update(t);let i=Ym(this._suit.parent.scale.x,this._foxScale??1,8,t);this.foxSpot.scale.setScalar(i),this.foxSpot.rotation.y=.3+Math.sin(r*.35)*.12*n+this._mouse.sx*.5}if(this._gunIn=Math.min(1,this._gunIn+t/.55),this._shown){let e=Xm(this._gunIn),{pivot:t,scale:i}=this._shown;t.scale.setScalar(i*(.6+.4*e)),t.rotation.set(.1,.35+(n?(1-e)*-2.4+Math.sin(r*.55)*.55:0),0),t.position.y=Math.sin(r*1.3)*.03*n-(1-e)*.25}let i=this.area.getBoundingClientRect(),a=innerWidth,o=innerHeight,s=o*Math.max(Km/Math.max(80,i.height),Gm/Math.max(80,i.width))/2/Math.tan(Wm*Math.PI/360);this._mouse.sx=Ym(this._mouse.sx,this._mouse.x*n,4,t),this._mouse.sy=Ym(this._mouse.sy,this._mouse.y*n,4,t);let c=this.camera;c.aspect=a/o,c.position.set(qm.x+this._mouse.sx*.5,qm.y+.2-this._mouse.sy*.25,s),c.lookAt(qm),c.setViewOffset(a,o,a/2-(i.left+i.width/2),o/2-(i.top+i.height/2),a,o),Gs(56),this.postfx.renderView(this.scene,c,t)}dispose(){this._disposed=!0,cancelAnimationFrame(this._raf),removeEventListener(`pointermove`,this._onMouse),this.scene.traverse(e=>{(e.isMesh||e.isPoints)&&(this._suit&&Qm(e,this._suit)||e.geometry.dispose())}),this.scene.clear(),this._guns.clear()}},Qm=(e,t)=>{for(let n=e;n;n=n.parent)if(n===t)return!0;return!1},$m=(e,t)=>{for(let n=e;n&&n!==t;n=n.parent)if(!n.visible)return!1;return!0};function eh(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t,n(r.getContext(`2d`));let i=new Ke(r);return i.colorSpace=he,i}var th=()=>eh(64,64,e=>{let t=e.createRadialGradient(32,32,4,32,32,32);t.addColorStop(0,`rgba(0,0,8,0.85)`),t.addColorStop(1,`rgba(0,0,8,0)`),e.fillStyle=t,e.fillRect(0,0,64,64)}),nh=()=>eh(1024,512,e=>{e.fillStyle=`#b9bfd0`,e.fillRect(0,0,1024,512);let t=(()=>{let e=7;return()=>(e=e*16807%2147483647)/2147483647})();for(let n=0;n<26;n++)e.fillStyle=`rgba(110,118,145,${.08+t()*.14})`,e.beginPath(),e.ellipse(t()*1024,90+t()*330,40+t()*110,25+t()*60,t()*3,0,7),e.fill();for(let n=0;n<260;n++){let n=t()*1024,r=t()*512,i=2+t()**4*30;e.fillStyle=`rgba(88,96,124,0.35)`,e.beginPath(),e.arc(n,r,i,0,7),e.fill(),e.strokeStyle=`rgba(235,240,255,0.35)`,e.lineWidth=Math.max(1,i*.14),e.beginPath(),e.arc(n,r,i,2.4,5.4),e.stroke()}}),rh=`/games/moon-rangers/assets/space_station-DjHNGt6z.jpg`,ih=`/games/moon-rangers/assets/moon_city-ClxQxX7-.jpg`,ah=.5,oh=.4,sh=.35,ch=1.7,lh=.35,uh=.15,dh=Math.SQRT2,fh=class{constructor(e){this.zones=e.walkableZones,this.boxes=e.hitObjects.map(e=>{let{width:t,height:n,depth:r}=e.geometry.parameters,{x:i,y:a,z:o}=e.position;return{mesh:e,x0:i-t/2,x1:i+t/2,y0:a-n/2,y1:a+n/2,z0:o-r/2,z1:o+r/2}}).filter(e=>e.y1>uh),this.minX=Math.min(...this.zones.map(e=>e.xMin)),this.minZ=Math.min(...this.zones.map(e=>e.zMin)),this.cols=Math.ceil((Math.max(...this.zones.map(e=>e.xMax))-this.minX)/ah),this.rows=Math.ceil((Math.max(...this.zones.map(e=>e.zMax))-this.minZ)/ah);let t=this.cols*this.rows;this.grid=new Uint8Array(t),this._g=new Float32Array(t),this._from=new Int32Array(t),this._seen=new Uint32Array(t),this._done=new Uint32Array(t),this._search=0,this.rebuild()}rebuild(){this.active=this.boxes.filter(e=>!e.mesh.userData.broken),this.walls=this.active.filter(e=>e.y0<ch&&e.y1>lh);for(let e=0;e<this.grid.length;e++){let[t,n]=this._centre(e);this.grid[e]=+!!this.blocked(t,n)}}inZone(e,t,n=sh){return this.zones.some(r=>e>=r.xMin+n&&e<=r.xMax-n&&t>=r.zMin+n&&t<=r.zMax-n)}blocked(e,t){return!this.inZone(e,t)||this.walls.some(n=>ph(n,e,t,oh))}solidAt(e,t,n,r){return this.active.some(i=>i.y1>n+lh&&i.y0<n+ch&&ph(i,e,t,r))}floorAt(e,t,n,r){let i=0;for(let a of this.active)a.y1>i&&a.y1<=n+lh&&ph(a,e,t,r*.7)&&(i=a.y1);return i}ceilingAt(e,t,n,r){let i=1/0;for(let a of this.active)a.y0<i&&a.y0>=n+ch-.05&&ph(a,e,t,r*.7)&&(i=a.y0);return i}_cell(e,t){let n=Math.floor((e-this.minX)/ah),r=Math.floor((t-this.minZ)/ah);return n<0||r<0||n>=this.cols||r>=this.rows?-1:r*this.cols+n}_centre(e){return[this.minX+(e%this.cols+.5)*ah,this.minZ+(Math.floor(e/this.cols)+.5)*ah]}_free(e,t){let n=this._cell(e,t);return n>=0&&!this.grid[n]}clear(e,t,n,r){let i=Math.ceil(Math.hypot(n-e,r-t)/.2);for(let a=1;a<=i;a++)if(!this._free(e+(n-e)*a/i,t+(r-t)*a/i))return!1;return!0}_nearestFreeCell(e,t){let n=Math.max(0,Math.min(this.cols-1,Math.floor((e-this.minX)/ah))),r=Math.max(0,Math.min(this.rows-1,Math.floor((t-this.minZ)/ah))),i=-1,a=1/0;for(let o=0;o<40&&i<0;o++)for(let s=r-o;s<=r+o;s++)for(let c=n-o;c<=n+o;c++){if(Math.max(Math.abs(s-r),Math.abs(c-n))!==o||s<0||c<0||s>=this.rows||c>=this.cols)continue;let l=s*this.cols+c;if(this.grid[l])continue;let[u,d]=this._centre(l),f=(u-e)**2+(d-t)**2;f<a&&(a=f,i=l)}return i}nearestFree(e,t){if(!this.blocked(e,t))return[e,t];let n=this._nearestFreeCell(e,t);return n<0?[e,t]:this._centre(n)}nextPoint(e,t,n,r){if(this.clear(e,t,n,r))return null;let i=this._path(this._nearestFreeCell(e,t),this._nearestFreeCell(n,r));if(!i)return null;for(let n=i.length-1;n>0;n--){let[r,a]=this._centre(i[n]);if(this.clear(e,t,r,a))return[r,a]}return this._centre(i[Math.min(1,i.length-1)])}_path(e,t){if(e<0||t<0)return null;let{cols:n,rows:r,grid:i,_g:a,_from:o,_seen:s,_done:c}=this,l=++this._search,u=t%n,d=Math.floor(t/n),f=(e,t)=>{let n=Math.abs(e-u),r=Math.abs(t-d);return Math.max(n,r)+(dh-1)*Math.min(n,r)},p=new mh;for(a[e]=0,s[e]=l,o[e]=-1,p.push(e,f(e%n,Math.floor(e/n)));p.size;){let e=p.pop();if(e===t){let t=[];for(let n=e;n!==-1;n=o[n])t.push(n);return t.reverse()}if(c[e]===l)continue;c[e]=l;let u=e%n,d=Math.floor(e/n);for(let t=-1;t<=1;t++)for(let m=-1;m<=1;m++){if(!t&&!m)continue;let h=u+m,g=d+t;if(h<0||g<0||h>=n||g>=r)continue;let _=g*n+h;if(i[_]||c[_]===l||t&&m&&(i[d*n+h]||i[g*n+u]))continue;let v=a[e]+(t&&m?dh:1);s[_]===l&&v>=a[_]||(s[_]=l,a[_]=v,o[_]=e,p.push(_,v+f(h,g)))}}return null}};function ph(e,t,n,r){let i=t-Math.max(e.x0,Math.min(t,e.x1)),a=n-Math.max(e.z0,Math.min(n,e.z1));return i*i+a*a<r*r}var mh=class{constructor(){this.ids=[],this.keys=[]}get size(){return this.ids.length}push(e,t){let{ids:n,keys:r}=this,i=n.length;for(n.push(e),r.push(t);i>0;){let e=i-1>>1;if(r[e]<=t)break;n[i]=n[e],r[i]=r[e],i=e}n[i]=e,r[i]=t}pop(){let{ids:e,keys:t}=this,n=e[0],r=e.pop(),i=t.pop(),a=e.length;if(a){let n=0;for(;;){let r=2*n+1;if(r>=a||(r+1<a&&t[r+1]<t[r]&&r++,t[r]>=i))break;e[n]=e[r],t[n]=t[r],n=r}e[n]=r,t[n]=i}return n}},hh=420,gh=220,_h=36,vh=180,yh=140,bh=28,xh=8,Sh=.16,Ch=new N(0,0,1),wh=new N(0,1,0),Th=new Le,Eh=new M,Dh=new M,Oh=new N,kh=new N,Ah=new N,jh=new k,Mh=new Le().makeScale(0,0,0),Nh=(e,t)=>e+Math.random()*(t-e);function Ph(e,t,n){let r=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return(r-Math.floor(r))*2-1}function Fh(e,t){let n=document.createElement(`canvas`);n.width=n.height=e,t(n.getContext(`2d`),e);let r=new Ke(n);return r.colorSpace=he,r}var Ih=(e,t,n)=>{let r=e.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);for(let[e,t]of n)r.addColorStop(e,t);e.fillStyle=r,e.fillRect(0,0,t,t)},Lh=()=>Fh(64,(e,t)=>{Ih(e,t,[[0,`rgba(6,8,14,1)`],[.22,`rgba(8,10,18,1)`],[.3,`rgba(196,206,226,0.85)`],[.42,`rgba(90,98,120,0.5)`],[1,`rgba(10,12,20,0)`]]),e.strokeStyle=`rgba(8,10,18,0.8)`,e.lineWidth=1.6;for(let n=0;n<7;n++){let r=n*.9+.3,i=t*(.3+.16*(n*37%10)/10);e.beginPath(),e.moveTo(t/2+Math.cos(r)*t*.14,t/2+Math.sin(r)*t*.14),e.lineTo(t/2+Math.cos(r+.15)*i,t/2+Math.sin(r+.15)*i),e.stroke()}}),Rh=()=>Fh(128,(e,t)=>{Ih(e,t,[[0,`rgba(4,4,8,0.95)`],[.45,`rgba(8,8,14,0.75)`],[1,`rgba(8,8,14,0)`]]),e.strokeStyle=`rgba(6,6,10,0.55)`;for(let n=0;n<26;n++){let r=n/26*Math.PI*2,i=t*(.3+.19*(n*53%17)/17);e.lineWidth=2+n%4,e.beginPath(),e.moveTo(t/2+Math.cos(r)*t*.1,t/2+Math.sin(r)*t*.1),e.lineTo(t/2+Math.cos(r)*i,t/2+Math.sin(r)*i),e.stroke()}}),zh=()=>Fh(64,(e,t)=>Ih(e,t,[[0,`rgba(255,255,255,0.8)`],[.5,`rgba(255,255,255,0.32)`],[1,`rgba(255,255,255,0)`]])),Bh=class{constructor({scene:e,map:t,onCoverChanged:n}){this.scene=e,this.map=t,this.onCoverChanged=n,this.canBreak=!0,this.gravity=t.moonGravity??26,this._ray=new qe,this._ray.layers.set(1),this._holes=this._decals(gh,Lh()),this._scorches=this._decals(_h,Rh());let r=new P(1,1,1);this._chips=this._particles(vh,r,new at({color:8226470,roughness:.8})),this._sparks=this._particles(yh,r,new z({color:16761706}));let i=zh();this._puffs=Array.from({length:bh},()=>this._add(new re(new se({map:i,transparent:!0,depthWrite:!1,color:9081e3}))));let a=new D(1,2);this._balls=Array.from({length:xh},()=>this._add(new R(a,new z({transparent:!0,depthWrite:!1,blending:2})))),this._nextPuff=this._nextBall=0,this.cover=new Map;for(let{collider:e,parts:n,sloped:r}of t.breakables){let{width:t,height:i,depth:a}=e.geometry.parameters;this.cover.set(e,{collider:e,sloped:r,hp:hh,stage:0,w:t,h:i,d:a,base:e.position.y-i/2,parts:n.map(e=>({...e,rest:e.mesh.geometry.attributes.position.array.slice(e.start*3,(e.start+e.count)*3)}))})}}_add(e){return e.visible=!1,e.userData.life=0,e.raycast=()=>{},this.scene.add(e),e}_instanced(e,t,n){let r=new Se(t,n,e);r.instanceMatrix.setUsage(v),r.frustumCulled=!1,r.raycast=()=>{};for(let t=0;t<e;t++)r.setMatrixAt(t,Mh);return this.scene.add(r),r}_decals(e,t){let n=new z({map:t,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),r=this._instanced(e,new jt(1,1),n);return r.renderOrder=1,{mesh:r,next:0,on:Array(e).fill(null)}}_particles(e,t,n){return{mesh:this._instanced(e,t,n),next:0,live:0,list:Array.from({length:e},()=>({life:0,max:1,p:new N,v:new N,r:new N,s:new N,streak:!1}))}}shot(e,t,n=25,r=.4){let i=Ah.copy(t).sub(e),a=i.length();if(a<.01)return null;this._ray.set(e,i.divideScalar(a)),this._ray.far=a+r;let o=this._ray.intersectObjects(this.map.hitObjects,!1)[0];if(!o)return null;let s=o.face.normal.clone(),c=this.cover.get(o.object);return c?.sloped||this._stamp(this._holes,o.point,s,Nh(.15,.24),o.object),this._burst(this._chips,o.point,s,3,{speed:3.2,size:.045,life:.8}),this._burst(this._sparks,o.point,s,3,{speed:6,size:.02,life:.22,streak:!0}),Math.random()<.5&&this._puff(o.point,.35,.5,.35),c&&this._hurt(c,n),o}trace(e,t,n){return this._ray.set(e,t),this._ray.far=n,this._ray.intersectObjects(this.map.hitObjects,!1)[0]}explode(e,t=6,{color:n=16747056,damage:r=300}={}){let i=e.clone();i.y=Math.max(.3,i.y);for(let[e,r,a]of[[t*.42,.32,n],[t*.26,.22,16773312]]){let t=this._balls[this._nextBall++%xh];t.position.copy(i),t.material.color.setHex(a),Object.assign(t.userData,{life:r,max:r,size:e}),t.visible=!0}for(let e=0;e<9;e++)this._puff(Oh.set(i.x+Nh(-1,1)*t*.22,i.y+Nh(0,.8),i.z+Nh(-1,1)*t*.22),t*Nh(.22,.4),Nh(.9,1.7),.55);this._burst(this._chips,i,wh,26,{speed:9,size:.1,life:3.2,spread:1.1}),this._burst(this._sparks,i,wh,34,{speed:15,size:.035,life:.5,streak:!0,spread:1.3});for(let e of[[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]){this._ray.set(i,Ah.set(...e)),this._ray.far=e[1]?3:t*.35;let n=this._ray.intersectObjects(this.map.hitObjects,!1)[0];n&&!this.cover.has(n.object)?this._stamp(this._scorches,n.point,n.face.normal,t*Nh(.5,.65),n.object):!n&&e[1]&&this._stamp(this._scorches,Oh.set(i.x,0,i.z),wh,t*.6,null)}for(let e of this.cover.values()){let n=Math.max(0,Math.abs(i.x-e.collider.position.x)-e.w/2),a=Math.max(0,Math.abs(i.z-e.collider.position.z)-e.d/2),o=Math.hypot(n,a);o<t*.7&&this._hurt(e,r*(1-o/t))}}reset(){for(let e of this.cover.values())e.stage&&this._shape(e,0),e.collider.userData.broken&&(e.collider.userData.broken=!1,e.collider.layers.set(1)),e.hp=hh,e.stage=0;for(let e of[this._holes,this._scorches])e.on.forEach((t,n)=>e.mesh.setMatrixAt(n,Mh)),e.on.fill(null),e.mesh.instanceMatrix.needsUpdate=!0;this.onCoverChanged?.()}update(e){this._step(this._chips,e,this.gravity),this._step(this._sparks,e,this.gravity*.6);for(let t of this._puffs){if(!t.visible)continue;let n=t.userData;if(n.life-=e,n.life<=0){t.visible=!1;continue}let r=1-n.life/n.max;t.position.y+=e*.6,t.scale.setScalar(n.size*(.6+r*1.5)),t.material.opacity=n.alpha*(1-r)}for(let t of this._balls){if(!t.visible)continue;let n=t.userData;if(n.life-=e,n.life<=0){t.visible=!1;continue}let r=1-n.life/n.max;t.scale.setScalar(n.size*(.35+.65*Math.sqrt(r))),t.material.opacity=(1-r)*.9}}_hurt(e,t){if(!this.canBreak||e.hp<=0)return;e.hp-=t;let n=e.hp<=0?3:e.hp<hh*.35?2:+(e.hp<hh*.7);if(n===e.stage)return;e.stage=n,this._shape(e,n);let r=Oh.copy(e.collider.position).clone();this._burst(this._chips,r,wh,n===3?34:10,{speed:n===3?6:4,size:.13,life:n===3?6:2,spread:1.2,area:[e.w,e.h,e.d]});for(let t=0;t<(n===3?6:2);t++)this._puff(Oh.set(r.x+Nh(-.5,.5)*e.w,r.y,r.z+Nh(-.5,.5)*e.d),1.3,Nh(.8,1.4),.5);n<3||(e.collider.userData.broken=!0,e.collider.layers.disableAll(),this._holes.on.forEach((t,n)=>{t===e.collider&&this._holes.mesh.setMatrixAt(n,Mh)}),this._holes.mesh.instanceMatrix.needsUpdate=!0,this._stamp(this._scorches,Oh.set(r.x,e.base,r.z),wh,Math.max(e.w,e.d)*1.7,null),this.onCoverChanged?.(r))}_shape(e,t){let n=[0,.05,.12,.2][t],{x:r,z:i}=e.collider.position;for(let{mesh:a,start:o,count:s,rest:c}of e.parts){let l=a.geometry.attributes.position,u=l.array;for(let a=0;a<s;a++){let s=(o+a)*3,l=c[a*3],d=c[a*3+1],f=c[a*3+2],p=Math.round(l*8),m=Math.round(d*8),h=Math.round(f*8),g=(d-e.base)/e.h;u[s]=l+Ph(p,m,h)*n*g-(t<3?(l-r)*n*g:-(l-r)*.12),u[s+1]=t===3?e.base+(d-e.base)*Sh+Ph(h,p,m)*.05*g:d-Math.abs(Ph(m,h,p))*n*1.4*g,u[s+2]=f+Ph(h,m,p)*n*g-(t<3?(f-i)*n*g:-(f-i)*.12)}l.addUpdateRange(o*3,s*3),l.needsUpdate=!0}}_stamp(e,t,n,r,i){let a=e.next++%e.on.length;Eh.setFromUnitVectors(Ch,n),Dh.setFromAxisAngle(Ch,Math.random()*Math.PI*2),e.mesh.setMatrixAt(a,Th.compose(Oh.copy(t).addScaledVector(n,.012),Eh.multiply(Dh),kh.setScalar(r))),e.mesh.instanceMatrix.needsUpdate=!0,e.on[a]=i}_puff(e,t,n,r){let i=this._puffs[this._nextPuff++%bh];i.position.copy(e),i.visible=!0,Object.assign(i.userData,{life:n,max:n,size:t,alpha:r})}_burst(e,t,n,r,{speed:i,size:a,life:o,spread:s=.8,streak:c=!1,area:l=null}){for(let u=0;u<r;u++){let r=e.list[e.next++%e.list.length];r.p.copy(t).addScaledVector(n,.05),l&&r.p.add(kh.set(Nh(-.5,.5)*l[0],Nh(-.5,.5)*l[1],Nh(-.5,.5)*l[2])),r.v.set(Nh(-1,1),Nh(-1,1),Nh(-1,1)).multiplyScalar(s).add(n).normalize().multiplyScalar(i*Nh(.4,1)),r.r.set(Nh(0,6),Nh(0,6),Nh(0,6));let u=a*Nh(.5,1.4);r.s.set(u,u*(c?1:Nh(.4,1)),c?u*9:u),r.life=r.max=o*Nh(.7,1.2),r.streak=c}e.live=1}_step(e,t,n){e.live&&(e.live=0,e.list.forEach((r,i)=>{if(r.life<=0)return;if(r.life-=t,e.live++,r.life<=0){e.mesh.setMatrixAt(i,Mh);return}r.v.y-=n*t,r.p.addScaledVector(r.v,t),r.p.y<.1&&r.v.y<0&&(r.p.y=.1,r.v.set(r.v.x*.45,-r.v.y*.3,r.v.z*.45));let a=Math.min(1,r.life/Math.min(.5,r.max));if(r.streak)Eh.setFromUnitVectors(Ch,Ah.copy(r.v).normalize());else{let e=Math.min(1,r.v.lengthSq())*t*8;r.r.x+=e,r.r.y+=e*.7,Eh.setFromEuler(jh.set(r.r.x,r.r.y,r.r.z))}e.mesh.setMatrixAt(i,Th.compose(r.p,Eh,kh.copy(r.s).multiplyScalar(a)))}),e.mesh.instanceMatrix.needsUpdate=!0)}},Vh=class{constructor(e,t=6){this.lights=[];for(let n=0;n<t;n++){let t=new ge(16777215,0,1,2);t.userData.stamp=0,e.add(t),this.lights.push(t)}this._clock=0}grab(e,t,n,r){let i=this.lights.reduce((e,t)=>e.userData.stamp<=t.userData.stamp?e:t),a=++this._clock;return i.userData.stamp=a,i.color.set(e),i.intensity=t,i.distance=n,i.position.copy(r),{light:i,owns:()=>i.userData.stamp===a,release:()=>{i.userData.stamp===a&&(i.intensity=0)}}}},Hh=[[65.41,[0,3,7]],[77.78,[0,3,7]],[58.27,[0,4,7]],[51.91,[0,4,8]]],Uh=4,Wh=60/118,Gh=Wh*Uh,Kh=e=>2**(e/12),qh=new class{constructor(){this._ctx=null,this._master=null,this._vol=.38,this._running=!1,this._stopAt=null}_getCtx(){return this._ctx||(this._ctx=new(window.AudioContext||window.webkitAudioContext),this._master=this._ctx.createGain(),this._master.gain.value=this._vol,this._master.connect(this._ctx.destination)),this._ctx.state===`suspended`&&this._ctx.resume(),this._ctx}setVolume(e){this._vol=Math.max(0,Math.min(1,e)),this._audioEl?this._audioEl.volume=this._vol:this._master&&this._master.gain.setTargetAtTime(this._vol,this._ctx.currentTime,.1)}start(){if(this._running)return;this._running=!0,this._stopAt=null;let e=ot(`music`,`theme`);if(e){this._audioEl||(this._audioEl=new Audio(e),this._audioEl.loop=!0),this._audioEl.volume=this._vol,this._audioEl.play().catch(()=>{});return}let t=this._getCtx();this._scheduleLoop(t.currentTime+.05)}stop(){this._running=!1,this._audioEl?this._audioEl.pause():this._master&&(this._master.gain.setTargetAtTime(0,this._ctx?.currentTime??0,.4),setTimeout(()=>{this._running=!1},800))}_scheduleLoop(e){if(!this._running)return;let t=this._getCtx();Hh.forEach(([n,r],i)=>{let a=e+i*Gh;this._scheduleBass(t,n,a),this._schedulePad(t,n,r,a),this._scheduleArp(t,n,r,a),this._scheduleDrum(t,a)});let n=e+Hh.length*Gh,r=n-t.currentTime-.1;setTimeout(()=>{this._running&&this._scheduleLoop(n)},Math.max(0,r*1e3-80))}_osc(e,t,n,r,i,a,o){let s=e.createOscillator(),c=e.createGain();s.type=t,s.frequency.value=n,c.gain.setValueAtTime(.001,i),c.gain.linearRampToValueAtTime(r,i+.008),c.gain.setValueAtTime(r,a-.04),c.gain.linearRampToValueAtTime(.001,a),s.connect(c),c.connect(o),s.start(i),s.stop(a+.02)}_scheduleBass(e,t,n){let r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.value=280,r.Q.value=1.8,r.connect(this._master),[t,t,t*Kh(7),t*Kh(7)].forEach((t,i)=>{let a=n+i*Wh;this._osc(e,`sawtooth`,t*.5,.55,a,a+Wh*.88,r)})}_schedulePad(e,t,n,r){let i=e.createGain();i.gain.value=.14,i.connect(this._master);let a=[-6,0,6];n.forEach(n=>{a.forEach(a=>{let o=e.createOscillator();o.type=`sawtooth`,o.frequency.value=t*Kh(n)*2,o.detune.value=a;let s=e.createGain();s.gain.setValueAtTime(.001,r),s.gain.linearRampToValueAtTime(1,r+Gh*.12),s.gain.setValueAtTime(1,r+Gh*.75),s.gain.linearRampToValueAtTime(.001,r+Gh),o.connect(s),s.connect(i),o.start(r),o.stop(r+Gh+.05)})})}_scheduleArp(e,t,n,r){let i=e.createGain();i.gain.value=.09,i.connect(this._master);let a=[];for(let e=0;e<16;e++)a.push(n[e%n.length]);let o=Wh/4;a.forEach((n,a)=>{let s=r+a*o;this._osc(e,`square`,t*Kh(n)*4,.18,s,s+o*.7,i)})}_scheduleDrum(e,t){for(let n=0;n<4;n++){let r=t+n*Wh;(n===0||n===2)&&this._kick(e,r),(n===1||n===3)&&this._snare(e,r),this._hihat(e,r),this._hihat(e,r+Wh*.5)}}_kick(e,t){let n=e.createOscillator(),r=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(160,t),n.frequency.exponentialRampToValueAtTime(40,t+.12),r.gain.setValueAtTime(.9,t),r.gain.exponentialRampToValueAtTime(.001,t+.28),n.connect(r),r.connect(this._master),n.start(t),n.stop(t+.3)}_snare(e,t){let n=e.sampleRate*.12,r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0);for(let e=0;e<n;e++)i[e]=Math.random()*2-1;let a=e.createBufferSource();a.buffer=r;let o=e.createGain(),s=e.createBiquadFilter();s.type=`highpass`,s.frequency.value=1800,o.gain.setValueAtTime(.38,t),o.gain.exponentialRampToValueAtTime(.001,t+.18),a.connect(s),s.connect(o),o.connect(this._master),a.start(t),a.stop(t+.2)}_hihat(e,t){let n=e.sampleRate*.06,r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0);for(let e=0;e<n;e++)i[e]=Math.random()*2-1;let a=e.createBufferSource();a.buffer=r;let o=e.createGain(),s=e.createBiquadFilter();s.type=`highpass`,s.frequency.value=7e3,o.gain.setValueAtTime(.12,t),o.gain.exponentialRampToValueAtTime(.001,t+.05),a.connect(s),s.connect(o),o.connect(this._master),a.start(t),a.stop(t+.07)}},Jh={double_kill:[`Double Kill!`,`Two down!`,`Double tap!`],triple_kill:[`Triple Kill!`,`Hat trick!`,`Three for one!`],quad_kill:[`Quad Kill!`,`Four!`,`Devastating!`],rampage:[`RAMPAGE!`,`Unstoppable!`,`Moon Ranger on fire!`],kill_5:[`5 kills! On fire!`,`Five and counting!`],kill_10:[`10 kills! Legendary!`,`Ten kills! Insane!`],match_start:[`Match starting — good luck!`,`Fox Games — fight!`,`Let's go Moon Rangers!`],match_win:[`Victory!`,`Alpha wins!`,`Bravo wins!`,`GG!`],match_lose:[`Defeat.`,`Better luck next time.`],points_earned:[`Fox Points earned!`,`Points incoming!`],ult_ready:[`Ultimate ready!`,`Ult charged!`,`Time to shine!`],headshot:[`Headshot!`,`One tap!`,`Sniper!`],kill:[`Eliminated!`,`Nice shot!`,`Target down!`],first_blood:[`First blood!`,`Drawing first blood!`],health_low:[`Danger — health critical!`,`Get to cover!`],objectives:[`Objective active!`,`Get to the point!`]},Yh={double_kill:3e3,triple_kill:3e3,quad_kill:3e3,rampage:5e3,kill_5:1e4,kill_10:1e4,headshot:2500,kill:1500,ult_ready:5e3,health_low:8e3,_default:1e3},Xh=.8,Zh=!0,Qh=[],$h=!1,eg={};function tg(e){let t=Yh[e]??Yh._default,n=eg[e]??0;return Date.now()-n>=t}function ng(e){return e[Math.floor(Math.random()*e.length)]}var rg=!1;function ig(e){let t=document.getElementById(`announcer-caption`);t||(t=document.createElement(`div`),t.id=`announcer-caption`,t.style.cssText=`position:fixed;bottom:14%;left:50%;transform:translateX(-50%);max-width:70vw;background:rgba(0,0,0,0.75);color:#fff;padding:6px 14px;border-radius:6px;font:600 15px sans-serif;z-index:970;pointer-events:none;transition:opacity 0.3s;text-align:center`,document.body.appendChild(t)),t.textContent=e,t.style.opacity=`1`,clearTimeout(t._t),t._t=setTimeout(()=>{t.style.opacity=`0`},2600)}function ag(e){if(rg&&e&&ig(e),!Zh||!window.speechSynthesis||!e)return;let t=new SpeechSynthesisUtterance(e);t.volume=Xh,t.rate=1.08,t.pitch=.9;let n=window.speechSynthesis.getVoices().find(e=>/male|guy|daniel|alex|tom/i.test(e.name));n&&(t.voice=n),t.onend=()=>{$h=!1,og()},t.onerror=()=>{$h=!1,og()},$h=!0,window.speechSynthesis.speak(t)}function og(){Qh.length===0||$h||ag(Qh.shift().text)}var sg={setVolume(e){Xh=Math.max(0,Math.min(1,e))},setEnabled(e){Zh=!!e},setSubtitles(e){rg=!!e},speak(e,t=0){Zh&&e&&(t>=2?(window.speechSynthesis?.cancel(),Qh=Qh.filter(e=>e.priority>=t),$h=!1,ag(e)):(Qh.some(t=>t.text===e)||Qh.push({text:e,priority:t}),$h||og()))},call(e,t=0){if(!Zh||!tg(e))return;let n=Jh[e];if(!n)return;eg[e]=Date.now();let r=ot(`announcer`,e);if(r){let e=new Audio(r);e.volume=Xh,e.play().catch(()=>{})}else this.speak(ng(n),t)},cancel(){window.speechSynthesis?.cancel(),Qh=[],$h=!1},FOX_LINES:Jh},cg={rifleman:`titan`,sniper:`luna`,cqb:`apollo`,tank:`eclipse`,healer:`meteor`},lg=.85,ug=!0,dg={},fg={spawn:0,ability:500,ult:500,kill:2e3,death:0,win:0},pg={setVolume(e){lg=Math.max(0,Math.min(1,e))},setEnabled(e){ug=!!e},call(e,t){if(!ug)return;let n=cg[e]??e,r=`${n}_${t}`,i=fg[t]??1e3;if(i>0&&Date.now()-(dg[r]??0)<i)return;dg[r]=Date.now();let a=ot(`heroes`,`${n}_${t}`);if(!a)return;let o=new Audio(a);o.volume=lg,o.play().catch(()=>{})}},mg=20,hg=250,gg=null,_g=[],vg=!1,yg={init(e){if(!e||!window.MediaRecorder)return!1;try{let t=e.captureStream(30),n=MediaRecorder.isTypeSupported(`video/webm;codecs=vp9`)?`video/webm;codecs=vp9`:MediaRecorder.isTypeSupported(`video/webm`)?`video/webm`:null;return n?(gg=new MediaRecorder(t,{mimeType:n,videoBitsPerSecond:25e5}),gg.ondataavailable=e=>{e.data&&e.data.size>0&&(_g.push({blob:e.data,ts:Date.now()}),bg())},gg.start(hg),vg=!0,console.log(`[ClipSystem] Recording started`),!0):!1}catch(e){return console.warn(`[ClipSystem] Could not start recording:`,e.message),!1}},get isActive(){return vg},async saveClip(){if(!vg||_g.length===0)return null;let e=_g.map(e=>e.blob);return new Blob(e,{type:gg?.mimeType??`video/webm`})},async downloadClip(e=`moon-rangers-clip-${Date.now()}.webm`){let t=await this.saveClip();if(!t){console.warn(`[ClipSystem] No clip data`);return}let n=URL.createObjectURL(t),r=document.createElement(`a`);return r.href=n,r.download=e,r.click(),setTimeout(()=>URL.revokeObjectURL(n),1e4),t},stop(){if(gg&&vg)try{gg.stop()}catch{}vg=!1}};function bg(){let e=Date.now()-mg*1e3;for(;_g.length>1&&_g[0].ts<e;)_g.shift()}var xg=null,Sg=null,Cg=null,wg=null,Tg=0,Eg={init(e){yg.init(e),Dg()},notifyMoment(e=`Epic moment!`){yg.isActive&&Sg&&(Sg.textContent=`💾 Save Clip · ${e}`,Sg.classList.add(`visible`),clearTimeout(Sg._hideTimer),Sg._hideTimer=setTimeout(()=>Sg.classList.remove(`visible`),6e3))},async save(e){yg.isActive&&(wg=await yg.saveClip(),wg&&(Tg++,yg.downloadClip(`moon-rangers-clip-${Tg}.webm`),Cg&&Cg.classList.add(`visible`)))}};function Dg(){xg=document.createElement(`div`),xg.id=`clip-hud`,xg.innerHTML=`
    <button id="clip-save-btn" class="clip-btn" style="display:none">💾 Save Clip</button>
    <button id="clip-share-btn" class="clip-btn" style="display:none">🐦 Share on X</button>
  `,document.body.appendChild(xg);let e=document.createElement(`style`);e.textContent=`
    #clip-hud { position:fixed; top:16px; right:16px; z-index:900; display:flex; flex-direction:column; gap:8px; pointer-events:none; }
    .clip-btn  { pointer-events:auto; padding:6px 14px; border-radius:8px; border:none; cursor:pointer;
                 background:rgba(0,0,0,0.75); color:#fff; font:bold 13px/1.4 sans-serif;
                 opacity:0; transition:opacity 0.3s; }
    .clip-btn.visible { opacity:1; }
  `,document.head.appendChild(e),Sg=document.getElementById(`clip-save-btn`),Cg=document.getElementById(`clip-share-btn`),Sg&&(Sg.style.display=`block`,Sg.addEventListener(`click`,()=>Eg.save())),Cg&&(Cg.style.display=`block`,Cg.addEventListener(`click`,Og))}function Og(){window.open(`https://twitter.com/intent/tweet?text=Just%20got%20an%20insane%20clip%20in%20Moon%20Rangers%20FPS!%20%F0%9F%8C%99%F0%9F%8E%AE%20%23MoonRangers%20%23FoxGames&url=https%3A%2F%2Fsolquicks.com%2Fgames%2Fmoon-rangers%2F`,`_blank`,`noopener,noreferrer`),Cg&&Cg.classList.remove(`visible`)}var kg=1.62,Ag=6,jg=5,Mg=[],Ng={torso:new P(.5,.65,.3),legs:new P(.45,.55,.28),head:new P(.32,.32,.32)};function Pg(e,t,n,r=4491468){let i=new ht({color:r}),a=new R(Ng.torso,i.clone()),o=new R(Ng.legs,i.clone()),s=new R(Ng.head,i.clone());a.position.copy(t).add(new N(0,.65,0)),o.position.copy(t).add(new N(0,.1,0)),s.position.copy(t).add(new N(0,1.2,0));let c=()=>new N((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4),l=[{mesh:a,vel:n.clone().add(new N((Math.random()-.5)*.8,0,(Math.random()-.5)*.8)),angVel:c()},{mesh:o,vel:n.clone().add(new N((Math.random()-.5)*1.2,n.y*.4,(Math.random()-.5)*1.2)),angVel:c()},{mesh:s,vel:n.clone().add(new N((Math.random()-.5)*.6,n.y*1.5,(Math.random()-.5)*.6)),angVel:c()}];return l.forEach(({mesh:t})=>e.add(t)),{parts:l,age:0,maxAge:Ag,update(e){for(let t of l){t.vel.y-=kg*e,t.mesh.position.addScaledVector(t.vel,e),t.mesh.rotation.x+=t.angVel.x*e,t.mesh.rotation.y+=t.angVel.y*e,t.mesh.rotation.z+=t.angVel.z*e,t.mesh.position.y<.1&&(t.mesh.position.y=.1,t.vel.y=Math.abs(t.vel.y)*.18,t.vel.x*=.8,t.vel.z*=.8,t.angVel.multiplyScalar(.6));let n=this.maxAge-this.age;n<1&&t.mesh.material.opacity===void 0&&(t.mesh.material.transparent=!0),n<1&&(t.mesh.material.opacity=Math.max(0,n))}},remove(e){for(let t of l)e.remove(t.mesh)}}}var Fg={spawn(e,t,n,r){for(;Mg.length>=jg;)Mg.shift().remove(e);let i=Pg(e,t,n,r);Mg.push(i)},update(e,t){for(let n=Mg.length-1;n>=0;n--){let r=Mg[n];r.age+=e,r.update(e),r.age>=r.maxAge&&(r.remove(t),Mg.splice(n,1))}}},Ig=`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`,Lg=6,Rg=6e5;function zg(){let e=``,t=new Uint8Array(Lg);crypto.getRandomValues(t);for(let n of t)e+=Ig[n%32];return e}var Bg=null,Vg=0,Hg=!1,Ug={get streamerMode(){return Hg},setStreamerMode(e){Hg=!!e,document.getElementById(`rs-wallet-status`)?.classList.toggle(`streamer-blur`,Hg),document.getElementById(`rs-wallet-btn`)?.classList.toggle(`streamer-blur`,Hg),Wg(),console.log(`[Party] Streamer mode ${Hg?`ON`:`OFF`}`)},createParty(){Bg=zg(),Vg=Date.now();let e=`${location.origin}${location.pathname}#party=${Bg}`;return console.log(`[Party] Created party ${Bg} → ${e}`),{code:Bg,url:e}},getActiveCode(){return Bg?Date.now()-Vg>Rg?(Bg=null,null):Bg:null},readFromURL(){let e=(location.hash??``).match(/[#&]party=([A-Z0-9]{6})/);return e?e[1]:null},privateRoomName(e){return`private_${e.toUpperCase()}`},async copyInvite(){let{code:e,url:t}=this.createParty();try{await navigator.clipboard.writeText(t)}catch{}return Gg(`Party code: ${e}\nLink copied!`),{code:e,url:t}}};function Wg(){let e=document.getElementById(`streamer-mode-style`);Hg&&!e?(e=document.createElement(`style`),e.id=`streamer-mode-style`,e.textContent=`.streamer-blur { filter: blur(6px); user-select:none; }`,document.head.appendChild(e)):!Hg&&e&&e.remove()}function Gg(e){let t=document.getElementById(`party-toast`);t||(t=document.createElement(`div`),t.id=`party-toast`,t.style.cssText=`position:fixed;bottom:72px;left:50%;transform:translateX(-50%);
      background:rgba(0,0,0,0.85);color:#fff;padding:10px 22px;border-radius:10px;
      font:bold 14px/1.4 sans-serif;z-index:990;opacity:0;transition:opacity 0.3s;
      white-space:pre-line;text-align:center;`,document.body.appendChild(t)),t.textContent=e,t.style.opacity=`1`,clearTimeout(t._timer),t._timer=setTimeout(()=>{t.style.opacity=`0`},3500)}var Kg={pitch:0,yaw:0,roll:0},qg=0,Jg=0,Yg=0,Xg=1,Zg={x:0,y:0,z:0},Qg={setReducedMotion(e){Xg=e?.25:1},kick(e,t=0,n=0){Kg.pitch+=e*Xg,Kg.yaw+=t*Xg,Kg.roll+=n*Xg},shake(e,t){e*Xg>=Jg/(Yg||1)*qg&&(qg=e*Xg,Yg=t,Jg=t)},update(e){let t=Math.exp(-e*16);Kg.pitch*=t,Kg.yaw*=t,Kg.roll*=t,Jg=Math.max(0,Jg-e)},apply(e){Zg.x=e.rotation.x,Zg.y=e.rotation.y,Zg.z=e.rotation.z;let t=Jg>0?Jg/Yg*qg:0;e.rotation.x+=Kg.pitch+(Math.random()-.5)*t,e.rotation.y+=Kg.yaw+(Math.random()-.5)*t,e.rotation.z+=Kg.roll+(Math.random()-.5)*t*.5},restore(e){e.rotation.set(Zg.x,Zg.y,Zg.z)}},$g=`mr_gun_progress_v1`,e_={hit:5,kill:100,headshotKill:50,maxHitsPerShot:2};function t_(e){let t=Math.max(0,Math.min(10,e)-1);return 400*t+50*t*(t-1)}var n_=[`muzzle`,`barrel`,`grip`,`mag`],r_={muzzle:`Muzzle`,barrel:`Barrel`,grip:`Grip`,mag:`Magazine`},i_=[{id:`steady_grip`,slot:`grip`,level:2,name:`Steady Grip`,desc:`Less recoil, slower aim-walk`,fx:{recoil:.85,adsMove:.95}},{id:`recoil_damper`,slot:`muzzle`,level:3,name:`Recoil Damper`,desc:`Less recoil, slightly slower aim`,fx:{recoil:.86,ads:1.06}},{id:`quick_mag`,slot:`mag`,level:4,name:`Quick Mag`,desc:`Faster reloads`,fx:{reload:.8}},{id:`short_barrel`,slot:`barrel`,level:5,name:`Short Barrel`,desc:`Faster aim, tighter hip, less range`,fx:{ads:.88,spread:.88,range:.85}},{id:`quick_grip`,slot:`grip`,level:6,name:`Quick Grip`,desc:`Faster aim and sprint-to-fire, more recoil`,fx:{ads:.86,sprint:.85,recoil:1.08}},{id:`long_barrel`,slot:`barrel`,level:7,name:`Long Barrel`,desc:`More range, slower aim`,fx:{range:1.25,ads:1.1,adsMove:.95}},{id:`long_brake`,slot:`muzzle`,level:8,name:`Long Brake`,desc:`More range, a little more recoil`,fx:{range:1.15,recoil:1.05}},{id:`drum_mag`,slot:`mag`,level:9,name:`Drum Mag`,desc:`50% more rounds, slower reloads`,fx:{mag:1.5,reload:1.15}}],a_=new Map(i_.map(e=>[e.id,e])),o_=[{id:`recon`,kills:3,name:`Recon Sweep`,desc:`Reveals every enemy through walls for 4 s`},{id:`shield`,kills:4,name:`Overshield`,desc:`+50 shield`},{id:`orbital`,kills:5,name:`Orbital Strike`,desc:`Strike where you aim`},{id:`visor`,kills:7,name:`Seeker Visor`,desc:`See enemies through walls for 10 s`}],s_=[`recon`,`orbital`,`visor`],c_=()=>({xp:{},equip:{},streaks:[...s_]});function l_(){try{let e=JSON.parse(localStorage.getItem($g)||`null`);if(e&&typeof e==`object`)return{xp:e.xp&&typeof e.xp==`object`?e.xp:{},equip:e.equip&&typeof e.equip==`object`?e.equip:{},streaks:Array.isArray(e.streaks)?e.streaks.filter(e=>o_.some(t=>t.id===e)).slice(0,3):[...s_]}}catch{}return c_()}var u_=l_(),d_=()=>{try{localStorage.setItem($g,JSON.stringify(u_))}catch{}},f_={xp(e){return Math.max(0,Number(u_.xp[e])||0)},level(e){let t=this.xp(e),n=1;for(;n<10&&t>=t_(n+1);)n++;return n},addXP(e,t){if(!e||!(t>0))return{level:this.level(e),leveledUp:!1,unlocked:[]};let n=this.level(e);u_.xp[e]=this.xp(e)+Math.round(t),d_();let r=this.level(e),i=r>n?i_.filter(e=>e.level>n&&e.level<=r):[];return{level:r,leveledUp:r>n,unlocked:i}},isUnlocked(e,t){let n=a_.get(t);return!!n&&this.level(e)>=n.level},equipped(e){let t=u_.equip[e]??{},n={};for(let r of n_){let i=t[r];i&&a_.get(i)?.slot===r&&this.isUnlocked(e,i)&&(n[r]=i)}return n},setEquipped(e,t,n){return!n_.includes(t)||n&&(a_.get(n)?.slot!==t||!this.isUnlocked(e,n))?!1:(u_.equip[e]={...u_.equip[e]??{},[t]:n||null},d_(),!0)},modsFor(e){let t={recoil:1,range:1,ads:1,spread:1,sprint:1,reload:1,adsMove:1,mag:1};for(let n of Object.values(this.equipped(e)))for(let[e,r]of Object.entries(a_.get(n)?.fx??{}))t[e]*=r;return t},streaks(){return o_.filter(e=>u_.streaks.includes(e.id)).sort((e,t)=>e.kills-t.kills)},setStreaks(e){let t=e.filter(e=>o_.some(t=>t.id===e));return t.length!==3||new Set(t).size!==3?!1:(u_.streaks=t,d_(),!0)},_reload(){u_=l_()}},p_=new Map([[Ec,`RangerRifle`],[Rc,`EclipseRifle`],[Sl,`MoonRifle`],[yl,`StarGun`],[ul,`MeteorMinigun`],[Al,`MoonPistol`],[gl,`MoonShotgun`],[Dl,`CraterMaker`],[pl,`MoonSniper`],[Xl,`SpaceKnife`],[Ll,`LifelineCarbine`],[Bl,`NebulaBeam`],[Gl,`VoidCannon`]]),m_=e=>(e&&p_.get(e.constructor))??``,h_=Math.PI/180,g_=1/0,__=new Map([[Ec,{key:`ranger_rifle`,name:`Ranger Rifle`,rpm:650,auto:!0,adsTime:.24,sprintToFire:.22,adsMove:.8,hip:3.2,ads:.2,moveSpread:2,airSpread:4,falloff:[[28,1],[48,.84],[g_,.72]],pen:.5,recoil:{up:.004,climb:.35,right:7e-4,drift:3e-5,wobble:.001},recover:.25,punch:.01,tacReload:1.7,emptyReload:2.3,chamber:!0}],[Rc,{key:`eclipse_rifle`,name:`Eclipse Rifle`,rpm:800,auto:!0,adsTime:.22,sprintToFire:.2,adsMove:.84,hip:2.9,ads:.3,moveSpread:1.7,airSpread:4,falloff:[[22,1],[38,.8],[g_,.65]],pen:.35,recoil:{up:.0031,climb:.3,right:-6e-4,drift:-2e-5,wobble:.0012},recover:.25,punch:.008,tacReload:1.8,emptyReload:2.2,chamber:!1}],[Sl,{key:`moon_rifle`,name:`Moon Rifle`,rpm:400,auto:!0,adsTime:.3,sprintToFire:.26,adsMove:.75,hip:3.8,ads:.1,moveSpread:2.4,airSpread:5,falloff:[[42,1],[70,.9],[g_,.8]],pen:.6,recoil:{up:.006,climb:.25,right:.0011,drift:4e-5,wobble:8e-4},recover:.3,punch:.016,tacReload:2,emptyReload:2.7,chamber:!0}],[yl,{key:`star_gun`,name:`Star Gun`,rpm:900,auto:!0,adsTime:.17,sprintToFire:.14,adsMove:.9,hip:2.4,ads:.55,moveSpread:1.2,airSpread:3,falloff:[[15,1],[26,.85],[g_,.65]],pen:.35,recoil:{up:.0028,climb:.3,right:6e-4,drift:2e-5,wobble:.0016},recover:.2,punch:.007,tacReload:1.4,emptyReload:1.9,chamber:!0}],[ul,{key:`meteor_minigun`,name:`Meteor Minigun`,rpm:900,auto:!0,adsTime:.45,sprintToFire:.4,adsMove:.6,hip:4.2,ads:1,moveSpread:2.5,airSpread:6,falloff:[[30,1],[55,.85],[g_,.75]],pen:.8,recoil:{up:.0022,climb:.2,right:9e-4,drift:2e-5,wobble:.0012},recover:.3,punch:.006,tacReload:3,emptyReload:3.6,chamber:!1}],[Al,{key:`moon_pistol`,name:`Moon Pistol`,rpm:0,auto:!1,adsTime:.14,sprintToFire:.1,adsMove:.95,hip:2,ads:.25,moveSpread:1,airSpread:3,falloff:[[20,1],[35,.85],[g_,.7]],pen:.25,recoil:{up:.016,climb:0,right:.002,drift:0,wobble:.003},recover:.85,punch:.02,tacReload:1.25,emptyReload:1.65,chamber:!0}],[gl,{key:`moon_shotgun`,name:`Moon Shotgun`,rpm:0,auto:!1,adsTime:.22,sprintToFire:.18,adsMove:.85,hip:.6,ads:.2,moveSpread:.6,airSpread:1.5,falloff:[[9,1],[16,.75],[24,.45],[g_,.2]],pen:0,recoil:{up:.035,climb:0,right:.004,drift:0,wobble:.004},recover:.9,punch:.045,tacReload:2.2,emptyReload:2.8,chamber:!1}],[Dl,{key:`crater_maker`,name:`Crater Maker`,rpm:0,auto:!1,adsTime:.34,sprintToFire:.3,adsMove:.7,hip:.8,ads:.3,moveSpread:.8,airSpread:2,falloff:[[10,1],[18,.7],[g_,.35]],pen:0,recoil:{up:.05,climb:0,right:.005,drift:0,wobble:.005},recover:.9,punch:.06,tacReload:2.9,emptyReload:3.5,chamber:!1}],[pl,{key:`moon_sniper`,name:`Moon Sniper`,rpm:0,auto:!1,adsTime:.38,sprintToFire:.32,adsMove:.55,hip:9,ads:0,moveSpread:4,airSpread:10,falloff:null,pen:1,recoil:{up:.06,climb:0,right:.006,drift:0,wobble:.006},recover:.85,punch:.07,tacReload:2.5,emptyReload:3.2,chamber:!0}],[Ll,{key:`lifeline_carbine`,name:`Lifeline Carbine`,rpm:900,auto:!0,adsTime:.22,sprintToFire:.2,adsMove:.85,hip:3,ads:.15,moveSpread:1.8,airSpread:4,falloff:[[30,1],[50,.85],[g_,.72]],pen:.45,recoil:{up:.0044,climb:.2,right:6e-4,drift:0,wobble:6e-4},recover:.75,punch:.009,tacReload:1.7,emptyReload:2.2,chamber:!0}],[Bl,{key:`nebula_beam`,name:`Nebula Beam`,rpm:900,auto:!0,adsTime:.26,sprintToFire:.22,adsMove:.8,hip:.8,ads:.1,moveSpread:.6,airSpread:2,falloff:[[22,1],[34,.8],[g_,.55]],pen:0,recoil:{up:0,climb:0,right:0,drift:0,wobble:0},recover:0,punch:.0012,tacReload:1.9,emptyReload:2.3,chamber:!1}],[Gl,{key:`void_cannon`,name:`Void Cannon`,rpm:0,auto:!1,adsTime:.34,sprintToFire:.28,adsMove:.7,hip:.8,ads:.1,moveSpread:.8,airSpread:2,falloff:null,pen:0,recoil:{up:.042,climb:0,right:-.004,drift:0,wobble:.004},recover:.9,punch:.05,tacReload:2.5,emptyReload:3,chamber:!1}]]);function v_(e){return e?__.get(e.constructor)??null:null}function y_(e,t){let n=e.up*(1+e.climb*Math.min(t,8)/8),r=e.right+e.drift*t+e.wobble*Math.sin(t*1.9+.6)*(t>2?1:.3);return[t===0?n*.6:n,r]}var b_=.65,x_=new qe;x_.layers.enable(1),x_.far=400;var S_=new Te(0,0),C_=new Le,w_=new N,T_=new N,E_=new it,D_=class{constructor(e){this.camera=e,this.weapon=null,this.profile=null,this.mods=f_.modsFor(``),this.adsProgress=0,this.spreadDeg=0,this._shot=0,this._sinceShot=99,this._climb=0,this._recovering=0,this._sinceSprint=99}attach(e){if(this.weapon=e,this.profile=v_(e),this._shot=0,this._climb=0,this._recovering=0,this.adsProgress=0,this.mods=f_.modsFor(this.profile?m_(e):``),!e||!this.profile||e._gfPatched)return;e._gfPatched=!0,this.mods.mag!==1&&e.magSize>1&&(e.magSize=Math.ceil(e.magSize*this.mods.mag),e.ammo=e.magSize);let t=this,n=e._startReload.bind(e);e._startReload=()=>{let r=e.reloading;if(n(),!e.reloading||r)return;let i=t.profile;e._gfTactical=e.ammo>0;let a=(e._gfTactical?i.tacReload:i.emptyReload)*t.mods.reload;e._reloadTimer=a,e._gfReloadTotal=a,t.onReloadStart?.(e._gfTactical)};let r=e.update.bind(e);e.update=n=>{let i=e.reloading;r(n),i&&!e.reloading&&e._gfTactical&&t.profile?.chamber&&e.ammo===e.magSize&&(e.ammo=e.magSize+1)};let i=e;Object.defineProperty(e,"reloadProgress",{configurable:!0,get(){return i.reloading?1-i._reloadTimer/(i._gfReloadTotal||1):0}})}canFire(){let e=this.profile;return!e||this._sinceSprint>=e.sprintToFire*this.mods.sprint*(this.tacticalSprintPenalty??1)}get moveMult(){let e=this.profile;return e?1+(Math.min(1,e.adsMove*this.mods.adsMove)-1)*this.adsProgress:1}update(e,t){let n=this.profile,r=this.weapon;this._sinceSprint=t.isSprinting?0:this._sinceSprint+e;let i=t.isADS&&!t.isSprinting&&!t.dead,a=(n?.adsTime??.2)*this.mods.ads;if(this.adsProgress=Math.max(0,Math.min(1,this.adsProgress+(i?e:-e*1.4)/a)),!n||!r){this.spreadDeg=0;return}let o=Math.hypot(t.velocity.x,t.velocity.z),s=Math.min(1,o/8),c=n.hip+n.moveSpread*s+(t.onGround?0:n.airSpread),l=c+(n.ads+n.moveSpread*s*.15+(t.onGround?0:n.airSpread*.5)-c)*this.adsProgress;t.isCrouching&&(l*=.8),this.spreadDeg=l*this.mods.spread,this._sinceShot+=e;let u=n.auto?Math.max(.18,108/n.rpm):.25;if(this._sinceShot>u&&this._shot>0&&(this._recovering+=this._climb*n.recover,this._climb=0,this._shot=0),this._recovering>0){let n=this._recovering*Math.min(1,e*9);t.pitchObj.rotation.x-=n,this._recovering-=n,this._recovering<1e-5&&(this._recovering=0)}}_thinWallBeforeTarget(e){let t=this.weapon;if(!(e>0)||!t?.hitObjects)return null;let n=x_;n.setFromCamera(S_,this.camera);let r=n.intersectObjects(t.hitObjects,!1).filter(e=>e.object.visible),i=r[0];if(!i||i.object.userData.dummy||!i.object.layers.isEnabled(1))return null;let a=i.object.geometry?.boundingBox??(i.object.geometry?.computeBoundingBox(),i.object.geometry?.boundingBox);if(!a)return null;C_.copy(i.object.matrixWorld).invert();let o=n.ray.direction;if(w_.copy(i.point).addScaledVector(o,e+.02).applyMatrix4(C_),a.containsPoint(w_)||(E_.origin.copy(w_),E_.direction.copy(o).negate().transformDirection(C_),!E_.intersectBox(a,T_)))return null;T_.applyMatrix4(i.object.matrixWorld);let s=i.distance+(e+.02)-T_.distanceTo(w_.applyMatrix4(i.object.matrixWorld));return r.find(e=>e.object!==i.object&&e.distance>s-.01)?.object.userData.dummy?i.object:null}fire(e){let t=this.weapon,n=this.profile;if(!n)return t.tryFire();let r=t._lastFireMs??0,i=e.pitchObj.rotation.x,a=e.root.rotation.y,o=this.camera,s=o.rotation.x,c=o.rotation.y,l=Math.sqrt(Math.random())*this.spreadDeg*h_*.5,u=Math.random()*Math.PI*2;o.rotation.x=s+Math.sin(u)*l,o.rotation.y=c+Math.cos(u)*l,o.updateMatrixWorld(!0);let d=e.root.position,f=n.falloff?n.falloff.map(([e,t])=>[e*this.mods.range,t]):null,p=this._thinWallBeforeTarget(n.pen??0);wo.active={x:d.x,z:d.z,falloff:f,pen:p?b_:1},p&&(p.visible=!1);let m;try{m=t.tryFire()}finally{p&&(p.visible=!0),wo.active=null,o.rotation.x=s,o.rotation.y=c,o.updateMatrixWorld(!0)}if(!m)return m;e.pitchObj.rotation.x=i,e.root.rotation.y=a,t._recoilPitch!==void 0&&(t._recoilPitch=0,t._recoilYaw=0);let[h,g]=y_(n.recoil,this._shot),_=this.mods.recoil*(1-.15*this.adsProgress);if(e.pitchObj.rotation.x=Math.min(Math.PI/2,e.pitchObj.rotation.x+h*_),e.root.rotation.y-=g*_,this._climb+=h*_,this._recovering=0,this._shot++,this._sinceShot=0,n.auto&&n.rpm>0){let e=6e4/n.rpm;r&&t._lastFireMs-r<e*1.5&&(t._lastFireMs=r+e)}let v=Math.sin(this._shot*2.3)*.25;return Qg.kick(n.punch*(1-.4*this.adsProgress),-n.punch*v*.3,n.punch*v*.4),m}},O_=class{constructor(e,{onEarned:t}={}){this.effects=e,this.onEarned=t,this.count=0,this.ready=[],this._picks=f_.streaks(),this._el=this._buildHud(),this._render()}refresh(){this._picks=f_.streaks(),this._render()}onKill(){this.count++;for(let e of this._picks)e.kills===this.count&&(this.ready.push(e.id),this.onEarned?.(e));this._render()}onDeath(){this.count=0,this._render()}use(){let e=this.ready.shift();return e?(this.effects[e]?.(),this._render(),e):null}reset(){this.count=0,this.ready=[],this.refresh()}_buildHud(){if(typeof document>`u`)return null;let e=document.createElement(`div`);return e.id=`killstreak-hud`,e.setAttribute(`aria-label`,`Killstreaks`),document.getElementById(`hud`)?.appendChild(e)??document.body.appendChild(e),e}_render(){let e=this._el;e&&e.replaceChildren(...this._picks.map(e=>{let t=document.createElement(`div`),n=this.ready.includes(e.id);t.className=`ks-row`+(n?` ready`:this.count>=e.kills?` used`:``);let r=document.createElement(`span`);r.className=`ks-kills`,r.textContent=n?`4`:`${Math.min(this.count,e.kills)}/${e.kills}`;let i=document.createElement(`span`);return i.textContent=e.name,t.append(r,i),t}))}},k_=[[`RangerRifle`,`Ranger Rifle`],[`MoonRifle`,`Moon Rifle`],[`StarGun`,`Star Gun`],[`MeteorMinigun`,`Meteor Minigun`],[`MoonShotgun`,`Moon Shotgun`],[`CraterMaker`,`Crater Maker`],[`MoonSniper`,`Moon Sniper`],[`MoonPistol`,`Moon Pistol`],[`EclipseRifle`,`Eclipse Rifle`],[`LifelineCarbine`,`Lifeline Carbine`],[`NebulaBeam`,`Nebula Beam`],[`VoidCannon`,`Void Cannon`]],A_=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r},j_={isOpen:!1,_root:null,_gun:`RangerRifle`,onShop:null,open(e){e&&k_.some(([t])=>t===e)&&(this._gun=e),this._root||this._build(),this._root.hidden=!1,this.isOpen=!0,this._render(),this._root.querySelector(`.lo-close`)?.focus()},close(){this._root&&(this._root.hidden=!0),this.isOpen=!1},_build(){let e=A_(`div`);e.id=`loadout-panel`,e.setAttribute(`role`,`dialog`),e.setAttribute(`aria-modal`,`true`),e.setAttribute(`aria-label`,`Loadout`),e.addEventListener(`click`,t=>{t.target===e&&this.close()}),e.addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.stopPropagation(),this.close())}),e.addEventListener(`mousedown`,e=>e.stopPropagation()),document.body.appendChild(e),this._root=e},_render(){let e=this._gun,t=A_(`div`,`lo-card`),n=A_(`div`,`lo-head`);n.append(A_(`h2`,null,`Loadout`));let r=A_(`button`,`lo-close`,`✕`);r.setAttribute(`aria-label`,`Close loadout`),r.addEventListener(`click`,()=>this.close()),n.append(r),t.append(n);let i=A_(`div`,`lo-tabs`);i.setAttribute(`role`,`tablist`);for(let[t,n]of k_){let r=A_(`button`,`lo-tab`+(t===e?` active`:``),`${n} · ${f_.level(t)}`);r.setAttribute(`role`,`tab`),r.setAttribute(`aria-selected`,String(t===e)),r.addEventListener(`click`,()=>{this._gun=t,this._render()}),i.append(r)}t.append(i);let a=f_.level(e),o=f_.xp(e),s=t_(a),c=t_(Math.min(10,a+1)),l=A_(`div`,`lo-level`);l.append(A_(`span`,null,a>=10?`Level ${a} · Mastered`:`Level ${a}`));let u=A_(`div`,`lo-bar`),d=A_(`div`,`lo-fill`);d.style.width=a>=10?`100%`:`${Math.round((o-s)/Math.max(1,c-s)*100)}%`,u.append(d),l.append(u,A_(`span`,`lo-xp`,a>=10?`${o} XP`:`${o-s} / ${c-s} XP`)),t.append(l);let f=f_.equipped(e),p=A_(`div`,`lo-slots`);for(let t of n_){let n=A_(`div`,`lo-slot`);n.append(A_(`h3`,null,r_[t]));let r=A_(`button`,`lo-att`+(f[t]?``:` on`),`None`);r.setAttribute(`aria-pressed`,String(!f[t])),r.addEventListener(`click`,()=>{f_.setEquipped(e,t,null),this._render()}),n.append(r);for(let r of i_.filter(e=>e.slot===t)){let i=f_.isUnlocked(e,r.id),a=A_(`button`,`lo-att`+(f[t]===r.id?` on`:``)+(i?``:` locked`));a.append(A_(`strong`,null,r.name),A_(`small`,null,i?r.desc:`Unlocks at level ${r.level}`)),a.disabled=!i,a.setAttribute(`aria-pressed`,String(f[t]===r.id)),a.addEventListener(`click`,()=>{f_.setEquipped(e,t,r.id),this._render()}),n.append(a)}p.append(n)}t.append(p);let m=A_(`div`,`lo-streaks lo-traits`);m.append(A_(`h3`,null,`Trait: one active (press X in a match to use)`));let h=A_(`div`,`lo-streak-row`),g=X.trait();for(let e of Lp){let t=X.owns(e.id),n=g?.id===e.id,r=A_(`button`,`lo-att`+(n?` on`:``));r.dataset.trait=e.id,r.append(A_(`strong`,null,e.name),A_(`small`,null,t?e.desc:`${e.desc}. ${X.lockedText(e.id)}`)),r.setAttribute(`aria-pressed`,String(n)),r.addEventListener(`click`,()=>{t?(X.setTrait(n?null:e.id),this._render()):(this.close(),this.onShop?.())}),h.append(r)}m.append(h),t.append(m);let _=A_(`div`,`lo-streaks`);_.append(A_(`h3`,null,`Killstreaks — three active (press 4 in a match to use)`));let v=new Set(f_.streaks().map(e=>e.id)),y=A_(`div`,`lo-streak-row`);for(let e of o_){let t=A_(`button`,`lo-att`+(v.has(e.id)?` on`:``));t.append(A_(`strong`,null,`${e.kills} · ${e.name}`),A_(`small`,null,e.desc)),t.setAttribute(`aria-pressed`,String(v.has(e.id))),t.addEventListener(`click`,()=>{if(v.has(e.id))return;let t=[...v].map(e=>o_.find(t=>t.id===e)).sort((t,n)=>Math.abs(t.kills-e.kills)-Math.abs(n.kills-e.kills))[0];f_.setStreaks([...v].filter(e=>e!==t.id).concat(e.id)),this._render()}),y.append(t)}_.append(y),t.append(_),t.append(A_(`p`,`lo-note`,`Guns earn XP from hits and kills. Choices are saved on this device.`)),this._root.replaceChildren(t)}},M_=null,N_=!1,P_=null,F_=null,I_={},L_=`rifleman`,R_=null,z_=null,B_=!1,V_=``,H_=(e,t,...n)=>{let r=document.createElement(e);return t&&(r.className=t),r.append(...n),r},U_=e=>`#${e.toString(16).padStart(6,`0`)}`;function W_(e,t,n,r){let i=H_(`button`,t,e);return i.type=`button`,n!==null&&i.setAttribute(`aria-pressed`,String(n)),i.addEventListener(`click`,r),i}function G_({id:e,title:t,tier:n,color:r,desc:i,on:a,use:o,art:s}){let c=!e||X.owns(e),l=H_(`div`,`sh-card`+(a?` on`:``));if(l.dataset.item=e??`none`,s&&l.append(s),n){let e=H_(`div`,`sh-tier`,n);e.style.color=r,l.append(e)}l.append(H_(`div`,`sh-name`,t)),i&&l.append(H_(`div`,`sh-desc`,i));let u=!c&&e.endsWith(`_holder`),d=W_(a?`In use`:c?`Use`:u?X.lockedText(e):z_===e?`Confirm: ${X.lockedText(e)}`:X.lockedText(e),`sh-buy`+(c?``:z_===e?` confirm`:` price`),a,async()=>{if(c){o(),V_=`${t} is on.`,q_();return}if(z_!==e){z_=e,V_=`Click again to spend ${X.lockedText(e)} on ${t}.`,q_();return}z_=null,B_=!0,V_=`Buying…`,q_();let n=await X.buy(e,t);B_=!1,V_=n.text,n.ok&&o(),q_()});return d.disabled=B_||a||u,l.append(d),l}function K_(e,t){let n=F_?.(e,t);if(n)return n.className=`sh-pic`,n;let r=H_(`div`,`sh-swatch`);return r.style.background=t?`linear-gradient(120deg, ${U_(t.body)} 55%, ${U_(t.emissive)} 55%)`:`linear-gradient(120deg, #3a465e 55%, #9fc4ff 55%)`,r}function q_(){if(!M_)return;let e=document.activeElement?.closest?.(`.sh-card`)?.dataset.item,t=hp.find(e=>e.role===L_);t&&!t.guns.includes(R_)&&(R_=t.guns[0]);let n=H_(`div`,`sh-box`),r=H_(`div`,`sh-balance`,X.points===null?`Sign in with your wallet in the main menu to spend Fox Points`:`${X.points.toLocaleString(`en-US`)} Fox Points`);n.append(H_(`div`,`sh-head`,H_(`h2`,``,`Shop`),r,W_(`Close`,`sh-close`,null,X_)));let i=H_(`div`,`sh-tabs`);for(let[e,t]of[...hp.map(e=>[e.role,e.name]),[`traits`,`Traits`]])i.append(W_(t,`sh-tab`,e===L_,()=>{L_=e,z_=null,V_=``,q_()}));n.append(i);let a=H_(`div`,`sh-grid`);if(t){let e=H_(`div`,`sh-tabs sh-guns`);for(let n of t.guns)e.append(W_(X.ownsGun(n)?I_[n]:`${I_[n]} · locked`,`sh-tab`,n===R_,()=>{R_=n,z_=null,V_=``,q_()}));if(n.append(e),!X.ownsGun(R_))a.append(G_({id:`gun_${R_}`,title:I_[R_],tier:`Gun`,color:U_(t.color),desc:`Unlocks for ${t.name}`,on:!1,use(){},art:K_(R_,null)}));else{let e=X.skin(R_);a.append(G_({id:null,title:`Standard`,tier:`Free`,color:`#9fb4dc`,on:!e,use:()=>X.setSkin(R_,null),art:K_(R_,null)}));for(let t of X.skins(R_))a.append(G_({id:t.id,title:t.name,tier:t.tier,color:t.color,on:e?.id===t.id,use:()=>X.setSkin(R_,t.id),art:K_(R_,t)}))}}else{let e=X.trait();n.append(H_(`p`,`sh-note`,`One trait at a time, with any class. Press X in a match to use it.`));for(let t of Lp)a.append(G_({id:t.id,title:t.name,desc:`${t.desc}. Ready again after ${t.cooldown} seconds.`,on:e?.id===t.id,use:()=>X.setTrait(t.id)}))}let o=H_(`div`,`sh-msg`,V_);o.setAttribute(`role`,`status`),n.append(a,o);let s=M_.scrollTop;M_.replaceChildren(n),M_.scrollTop=s,e&&M_.querySelector(`[data-item="${e}"] button`)?.focus()}var J_=`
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
`;function Y_(e){M_||(document.head.append(H_(`style`,``,J_)),M_=H_(`div`),M_.id=`shop-panel`,M_.setAttribute(`role`,`dialog`),M_.setAttribute(`aria-modal`,`true`),M_.setAttribute(`aria-label`,`Shop`),M_.addEventListener(`mousedown`,e=>e.stopPropagation()),M_.addEventListener(`click`,e=>e.stopPropagation()),M_.addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.stopPropagation(),X_())}),document.body.append(M_)),{names:I_,picture:F_=null,onClose:P_=null}=e,L_=e.role===`traits`||hp.some(t=>t.role===e.role)?e.role:hp[0].role,R_=e.gun??null,z_=null,V_=``,M_.hidden=!1,N_=!0,document.exitPointerLock(),q_(),M_.querySelector(`.sh-close`).focus(),X.refresh().then(()=>{N_&&!B_&&q_()})}function X_(){if(!N_)return;M_.hidden=!0,N_=!1,z_=null;let e=P_;P_=null,e?.()}var Z_=()=>N_,Q_=null;async function $_(e){if(!e)return!1;if(Q_?.wallet===e)return Q_.holder;let t=await Qp.api(`/api/rangers`);return!t.ok||t.data.verified===!1?!1:(Q_={wallet:e,holder:(t.data.rangers?.length??0)>0},Q_.holder)}var ev={tdm:{name:`Team Deathmatch`,short:`TDM`,secs:600,goal:40,goalText:`First to 40`},ffa:{name:`Free-for-All`,short:`FFA`,secs:480,goal:20,goalText:`First to 20 kills`},domination:{name:`Domination`,short:`DOM`,secs:480,goal:150,goalText:`Hold points · first to 150`},payload:{name:`Payload`,short:`PAY`,secs:300,goal:100,goalText:`Alpha pushes the cart · Bravo stops it`}},tv=[3373055,16724770],nv=14540253,rv=10,iv={space_station:[[-18,0,`A`],[0,0,`B`],[18,0,`C`]],moon_city:[[-16,0,`A`],[0,0,`B`],[16,0,`C`]]},av={space_station:[[0,-31],[0,31]],moon_city:[[0,-40],[-11,-37],[-15,-30],[-15,-6],[0,0],[15,6],[15,30],[11,37],[0,40]]},ov=4.5,sv=4,cv=2,lv=5,uv=1.2,dv=8,fv=.4,pv=[33,66],mv=60,hv=[`Ace`,`Comet`,`Dash`,`Echo`,`Flint`,`Gale`,`Halo`],gv=[`Rex`,`Ash`,`Fang`,`Grit`,`Kira`,`Nova`,`Onyx`],_v=[`Ace`,`Dusk`,`Fang`,`Rex`,`Zap`,`Kira`,`Nova`,`Grit`,`Comet`,`Onyx`,`Halo`,`Flint`],vv=class{constructor({mode:e,scene:t,map:n,player:r,dummies:i,name:a,role:o,ui:s}){this.mode=ev[e]?e:`tdm`,this.def=ev[this.mode],this.scene=t,this.map=n,this.player=r,this.dummies=i,this.ui=s,this.phase=`playing`,this.timeLeft=this.def.secs,this.score=[0,0],this._resetTimer=0,this._domTick=0,this.me={name:a,role:o,team:0,kills:0,deaths:0,isBot:!1,isMe:!0,get alive(){return!r.dead}};let c=this.mode===`ffa`,l=0,u=0;this.stats=new Map,i.forEach((e,t)=>{e.botName=c?_v[t%_v.length]:e.team===0?hv[l++%7]:gv[u++%7],this.stats.set(e,{name:e.botName,role:e.role,team:e.team,kills:0,deaths:0,isBot:!0,get alive(){return e.alive}})}),this._objects=[],this.mode===`domination`&&this._buildPoints(),this.mode===`payload`&&this._buildPayload(),this._buildHud(),this._pushScore()}recordKill(e,t){if(this.phase!==`playing`)return;let n=e===`player`?this.me:this.stats.get(e),r=t===`player`?this.me:this.stats.get(t);r&&r.deaths++,n&&n!==r&&(n.kills++,this.ui.onKillFeed?.(n.name,r?.name??`?`,this.mode===`ffa`?+!n.isMe:n.team),this.mode===`tdm`?(this.score[n.team]++,this.score[n.team]>=this.def.goal&&this._end()):this.mode===`ffa`&&n.kills>=this.def.goal&&this._end(),this._pushScore())}update(e){if(this.phase===`over`){this._resetTimer-=e,this._resetTimer<=0&&this._reset();return}let t=performance.now(),n=this._lastNow?Math.min(1,(t-this._lastNow)/1e3):e;this._lastNow=t,this.timeLeft=Math.max(0,this.timeLeft-n),this.mode===`domination`&&this._updatePoints(e),this.mode===`payload`&&this._updatePayload(e);for(let t of this._objects)t.userData.spin&&(t.rotation.y+=e*t.userData.spin);this.timeLeft<=0&&this.phase===`playing`&&this._end()}objectiveFor(e){if(this.phase!==`playing`)return null;if(this.mode===`domination`){let t=e.team,n=this.points,r=n[this.dummies.indexOf(e)%n.length],i=n.filter(e=>e.owner!==t),a=r;return i.length&&r.owner===t&&(a=i.reduce((t,n)=>Math.hypot(n.x-e._posX,n.z-e._posZ)<Math.hypot(t.x-e._posX,t.z-e._posZ)?n:t)),{x:a.x,z:a.z,r:2.5}}if(this.mode===`payload`){let t=this.cart.position;if(e.team===0)return{x:t.x,z:t.z,r:2.5};let n=this._pointAt(Math.min(100,this.pct+8));return{x:n[0],z:n[1],r:3}}return null}getPlayers(){return[this.me,...this.stats.values()].map(e=>({name:e.isMe?`${e.name} (you)`:e.name,role:e.role,kills:e.kills,deaths:e.deaths,isBot:e.isBot,alive:e.alive,team:this.mode===`ffa`?0:e.team}))}get scoreboardTitle(){return`${this.def.name} · ${this.def.goalText}`}get myKills(){return this.me.kills}dispose(){for(let e of this._objects)this.scene.remove(e);this._objects=[],this._hud?.remove()}_ffaLeader(){return[this.me,...this.stats.values()].reduce((e,t)=>t.kills>e.kills?t:e)}_labels(){switch(this.mode){case`ffa`:{let e=this._ffaLeader();return[`YOU   ${this.me.kills}`,e.kills===0?`0   TOP`:`${e.kills}   ${e.isMe?`YOU LEAD`:e.name.toUpperCase()}`]}case`payload`:return[`ALPHA   ${Math.floor(this.pct)}%`,`DEFEND   BRAVO`];default:return[`ALPHA   ${this.score[0]}`,`${this.score[1]}   BRAVO`]}}_pushScore(){this.lastScore=this.mode===`ffa`?[this.me.kills,this._ffaLeader().kills]:this.mode===`payload`?[Math.floor(this.pct),0]:[...this.score],this.ui.onScore?.(this._labels(),this.mode===`ffa`?[this.me.kills,this._ffaLeader().kills]:this.mode===`payload`?[Math.floor(this.pct),0]:[...this.score]),this._updateHud()}_end(){this.phase=`over`,this._resetTimer=rv;let e,t,n;if(this.mode===`ffa`){let r=this._ffaLeader(),i=[this.me,...this.stats.values()].filter(e=>e.kills===r.kills).length>1;e=i?`draw`:r.isMe?`A`:`B`,t=i?`Draw`:r.isMe?`You win!`:`${r.name} wins`,n=r.isMe?`${this.me.kills} kills · next best ${this._secondBest()}`:`You ${this.me.kills} · ${r.name} ${r.kills}`}else if(this.mode===`payload`)e=this.pct>=100?`A`:`B`,t=e===`A`?`Alpha Victory`:`Bravo Victory`,n=e===`A`?`Payload delivered`:`Payload stopped at ${Math.floor(this.pct)}%`;else{let[r,i]=this.score;e=r>i?`A`:i>r?`B`:`draw`,t=e===`A`?`Alpha Victory`:e===`B`?`Bravo Victory`:`Draw`,n=`${r} – ${i}`}this.ui.onOver?.({winner:e,title:t,scoreText:n,won:e===`A`,kills:this.me.kills})}_secondBest(){return Math.max(0,...[...this.stats.values()].map(e=>e.kills))}_reset(){this.phase=`playing`,this.timeLeft=this.def.secs,this.score=[0,0],this._domTick=0,this.me.kills=this.me.deaths=0;for(let e of this.stats.values())e.kills=e.deaths=0;if(this.points)for(let e of this.points)e.owner=-1,e.progress=0,this._paintPoint(e);this.cart&&(this.pct=0,this._nextCheckpoint=0,this._idle=0,this._placeCart()),this.ui.onReset?.(),this._pushScore()}_fighters(){let e=[];this.player.dead||e.push({team:0,x:this.player.root.position.x,z:this.player.root.position.z});for(let t of this.dummies)t.alive&&e.push({team:t.team,x:t._posX,z:t._posZ});return e}_countNear(e,t,n){let r=[0,0];for(let i of this._fighters())Math.hypot(i.x-e,i.z-t)<=n&&r[i.team===0?0:1]++;return r}_buildPoints(){let e=iv[this.map.id]??iv.space_station;this.points=e.map(([e,t,n])=>{let r=new x;r.position.set(e,0,t);let i=new z({color:nv,transparent:!0,opacity:.85,side:2,depthWrite:!1}),a=new R(new Ne(4.25,ov,48),i);a.rotation.x=-Math.PI/2,a.position.y=.06;let o=new z({color:nv,transparent:!0,opacity:.12,side:2,depthWrite:!1}),s=new R(new Dt(4.25,48),o);s.rotation.x=-Math.PI/2,s.position.y=.05;let c=new z({color:nv,transparent:!0,opacity:.18,depthWrite:!1}),l=new R(new f(.35,.35,9,12,1,!0),c);l.position.y=4.5;let u=yv(n);return u.position.y=3.2,r.add(a,s,l,u),this.scene.add(r),this._objects.push(r),{x:e,z:t,label:n,owner:-1,progress:0,ringMat:i,fillMat:o,beamMat:c}})}_paintPoint(e){let t=e.owner===-1?nv:tv[e.owner];e.ringMat.color.setHex(t),e.beamMat.color.setHex(t);let n=e.progress>0?tv[0]:e.progress<0?tv[1]:nv;e.fillMat.color.setHex(e.owner===-1?n:t),e.fillMat.opacity=.08+.22*Math.abs(e.progress)}_updatePoints(e){for(let t of this.points){let[n,r]=this._countNear(t.x,t.z,ov);if(n>0==r>0)continue;let i=n>0?1:-1,a=Math.min(3,n+r),o=1/sv*(1+.5*(a-1)),s=t.progress;t.progress=Math.max(-1,Math.min(1,t.progress+i*o*e)),t.owner!==-1&&Math.sign(t.progress)!==(t.owner===0?1:-1)&&t.progress!==s&&(t.owner=-1,this.ui.announce?.(`Point ${t.label} neutral`,`#dddddd`)),Math.abs(t.progress)>=1&&t.owner===-1&&(t.owner=t.progress>0?0:1,this.ui.announce?.(`${t.owner===0?`Alpha`:`Bravo`} captured ${t.label}`,t.owner===0?`#5a8cff`:`#ff5a4a`)),this._paintPoint(t)}if(this._domTick+=e,this._domTick>=cv){this._domTick-=cv;for(let e of this.points)e.owner!==-1&&this.score[e.owner]++;(this.score[0]>=this.def.goal||this.score[1]>=this.def.goal)&&this._end()}this._pushScore()}_buildPayload(){this.route=av[this.map.id]??av.space_station,this.segLens=[],this.routeLen=0;for(let e=1;e<this.route.length;e++){let t=Math.hypot(this.route[e][0]-this.route[e-1][0],this.route[e][1]-this.route[e-1][1]);this.segLens.push(t),this.routeLen+=t}let e=this.route.map(([e,t])=>new N(e,.07,t)),t=new le(new ft().setFromPoints(e),new i({color:16755251,transparent:!0,opacity:.7})),n=new x;for(let e of[...pv,100]){let[t,r]=this._pointAt(e),i=new R(new Ne(.9,1.2,24),new z({color:e===100?16724770:16755251,side:2,transparent:!0,opacity:.8}));i.rotation.x=-Math.PI/2,i.position.set(t,.08,r),n.add(i)}let r=new x,a=new R(new P(1.6,.9,2.4),new at({color:2765640,metalness:.6,roughness:.4}));a.position.y=.75;let o=new R(new j(.45,16,12),new z({color:16755251}));o.position.y=1.5,o.userData.spin=1.5;let s=new R(new Ne(4.85,lv,48),new z({color:16755251,side:2,transparent:!0,opacity:.35,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.06;let c=yv(`PAYLOAD`,`#ffaa33`);c.position.y=2.6,r.add(a,o,s,c),this.cart=r,this._cartRing=s.material,this.scene.add(t,n,r),this._objects.push(t,n,r),this.pct=0,this._nextCheckpoint=0,this._idle=0,this._placeCart()}_pointAt(e){let t=Math.max(0,Math.min(100,e))/100*this.routeLen;for(let e=0;e<this.segLens.length;e++){if(t<=this.segLens[e]||e===this.segLens.length-1){let n=this.segLens[e]?Math.min(1,t/this.segLens[e]):0,[r,i]=this.route[e],[a,o]=this.route[e+1];return[r+(a-r)*n,i+(o-i)*n,Math.atan2(a-r,o-i)]}t-=this.segLens[e]}return this.route[this.route.length-1]}_placeCart(){let[e,t,n]=this._pointAt(this.pct);this.cart.position.set(e,0,t),n!=null&&(this.cart.rotation.y=n)}_updatePayload(e){let[t,n]=this._countNear(this.cart.position.x,this.cart.position.z,lv),r=this._nextCheckpoint>0?pv[this._nextCheckpoint-1]:0,i=`idle`;for(t>0&&n===0?(i=`push`,this._idle=0,this.pct=Math.min(100,this.pct+uv*(1+.25*(Math.min(t,3)-1))*e)):t>0&&n>0?(i=`contested`,this._idle=0):(this._idle+=e,this._idle>dv&&(i=`rollback`,this.pct=Math.max(r,this.pct-fv*e))),this._cartRing.color.setHex(i===`push`?tv[0]:i===`contested`?16777215:i===`rollback`?tv[1]:16755251),this._cartState=i;this._nextCheckpoint<pv.length&&this.pct>=pv[this._nextCheckpoint];)this._nextCheckpoint++,this.timeLeft+=mv,this.ui.announce?.(`Checkpoint reached · +${mv}s`,`#ffaa33`);this._placeCart(),this.pct>=100&&this._end(),this._pushScore()}_buildHud(){if(this.mode!==`domination`&&this.mode!==`payload`)return;let e=document.createElement(`div`);e.id=`objective-hud`,e.style.cssText=`position:absolute;top:58px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;font:600 12px/1 inherit;letter-spacing:2px;color:#fff;pointer-events:none;z-index:5;`,document.getElementById(`hud`)?.appendChild(e)??document.body.appendChild(e),this._hud=e,this.mode===`domination`?this._hudPts=this.points.map(t=>{let n=document.createElement(`div`);n.style.cssText=`width:30px;height:30px;border:2px solid #ddd;border-radius:4px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:rgba(0,0,0,0.35);`;let r=document.createElement(`div`);r.style.cssText=`position:absolute;left:0;bottom:0;width:100%;height:0;opacity:0.6;`;let i=document.createElement(`span`);return i.textContent=t.label,i.style.position=`relative`,n.append(r,i),e.appendChild(n),{box:n,fill:r}}):e.innerHTML=`<div style="width:260px;height:10px;border:1px solid rgba(255,255,255,0.5);border-radius:5px;overflow:hidden;background:rgba(0,0,0,0.35);position:relative"><div id="obj-pay-fill" style="height:100%;width:0;background:#3377ff"></div>`+pv.map(e=>`<div style="position:absolute;top:0;bottom:0;left:${e}%;width:2px;background:#ffaa33"></div>`).join(``)+`</div><span id="obj-pay-state" style="min-width:110px;text-shadow:0 1px 3px #000,0 0 6px #000">PUSH</span>`}_updateHud(){if(this._hud){if(this.mode===`domination`)this.points.forEach((e,t)=>{let{box:n,fill:r}=this._hudPts[t],i=e.owner===-1?`#dddddd`:e.owner===0?`#3377ff`:`#ff3322`;n.style.borderColor=i,r.style.background=e.progress>=0?`#3377ff`:`#ff3322`,r.style.height=`${Math.abs(e.progress)*100}%`});else{let e=this._hud.querySelector(`#obj-pay-fill`),t=this._hud.querySelector(`#obj-pay-state`);e&&(e.style.width=`${this.pct}%`),t&&(t.textContent={push:`PUSHING`,contested:`CONTESTED`,rollback:`ROLLING BACK`,idle:`PUSH THE CART`}[this._cartState??`idle`])}}}};function yv(e,t=`#ffffff`){let n=document.createElement(`canvas`);n.width=256,n.height=128;let r=n.getContext(`2d`);r.font=`bold 84px sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.lineWidth=8,r.strokeStyle=`rgba(0,0,0,0.7)`,r.font=`bold ${e.length>2?44:84}px sans-serif`,r.strokeText(e,128,64),r.fillStyle=t,r.fillText(e,128,64);let i=new Ke(n),a=new re(new se({map:i,transparent:!0,depthWrite:!1}));return a.scale.set(e.length>2?3.2:1.6,e.length>2?1.6:.8,1),a}var bv={low:{label:`Low`,pixelRatioMax:1,shadowsEnabled:!1,bloomEnabled:!1,bloomStrength:0,bloomThreshold:1,bloomRadius:.4},medium:{label:`Medium`,pixelRatioMax:1.5,shadowsEnabled:!0,bloomEnabled:!0,bloomStrength:.35,bloomThreshold:.9,bloomRadius:.38},high:{label:`High`,pixelRatioMax:2,shadowsEnabled:!0,bloomEnabled:!0,bloomStrength:.55,bloomThreshold:.85,bloomRadius:.4}},xv=class{constructor(e,t){this._renderer=e,this._postfx=t,this._current=`high`,this._detectAndApply()}get current(){return this._current}apply(e){let t=bv[e];if(!t)return;this._current=e;let n=this._renderer;if(n.setPixelRatio(Math.min(window.devicePixelRatio,t.pixelRatioMax)),n.setSize(window.innerWidth,window.innerHeight),n.shadowMap.enabled=t.shadowsEnabled,this._postfx?.bloom){let e=this._postfx.bloom;this._postfx.quality=t.bloomEnabled?2:+!!t.shadowsEnabled,e.strength=t.bloomStrength,e.threshold=t.bloomThreshold,e.radius=t.bloomRadius}try{localStorage.setItem(`mr_graphics`,e)}catch{}}_detectAndApply(){try{let e=localStorage.getItem(`mr_graphics`);if(e&&bv[e]){this.apply(e);return}}catch{}let e=navigator.deviceMemory??4,t=navigator.hardwareConcurrency??4;e<=2||t<=2?this.apply(`low`):e<=4||t<=4?this.apply(`medium`):this.apply(`high`)}},Sv=new class{constructor(){this._ctx=null,this._layers={},this._active=new Set,this._mapId=null,this._enabled=!0,this._masterGain=null}init(){this._ctx||(this._ctx=new(window.AudioContext||window.webkitAudioContext),this._masterGain=this._ctx.createGain(),this._masterGain.gain.value=.18,this._masterGain.connect(this._ctx.destination),this._buildLayers())}_buildLayers(){let e=this._ctx;this._layers.cityDrone=this._drone([55,110,165],[.55,.35,.18],.9,1.4),this._layers.cityTraffic=this._wind(800,3200,.08,.3),this._layers.stationHum=this._drone([40,80,160,240],[.6,.4,.2,.1],.8,.9),this._layers.stationVent=this._noise(200,1800,.055,.25),this._layers.corridor=this._noise(400,3e3,.04,.18),this._layers.hubHum=this._drone([70,140,280],[.5,.3,.15],1,.5);for(let t of Object.values(this._layers))t.gain.gain.setValueAtTime(0,e.currentTime)}_drone(e,t,n,r){let i=this._ctx,a=i.createGain();a.connect(this._masterGain);for(let o=0;o<e.length;o++){let s=i.createOscillator();s.type=`sawtooth`,s.frequency.value=e[o];let c=i.createOscillator();c.frequency.value=n*(.8+Math.random()*.4);let l=i.createGain();l.gain.value=r/100*e[o]*.015,c.connect(l),l.connect(s.frequency);let u=i.createGain();u.gain.value=t[o]*.06,s.connect(u),u.connect(a),s.start(),c.start()}return{gain:a}}_noise(e,t,n,r=.3){let i=this._ctx,a=i.sampleRate*2,o=i.createBuffer(1,a,i.sampleRate),s=o.getChannelData(0);for(let e=0;e<a;e++)s[e]=Math.random()*2-1;let c=i.createBufferSource();c.buffer=o,c.loop=!0;let l=i.createBiquadFilter();l.type=`bandpass`,l.frequency.value=(e+t)/2,l.Q.value=r;let u=i.createGain();return u.gain.value=n,c.connect(l),l.connect(u),u.connect(this._masterGain),c.start(),{gain:u}}_wind(e,t,n){let r=this._ctx,i=r.sampleRate*4,a=r.createBuffer(1,i,r.sampleRate),o=a.getChannelData(0),s=0;for(let e=0;e<i;e++)s=s*.998+(Math.random()*2-1)*.002,o[e]=s;let c=r.createBufferSource();c.buffer=a,c.loop=!0;let l=r.createBiquadFilter();l.type=`highpass`,l.frequency.value=e;let u=r.createBiquadFilter();u.type=`lowpass`,u.frequency.value=t;let d=r.createGain();return d.gain.value=n,c.connect(l),l.connect(u),u.connect(d),d.connect(this._masterGain),c.start(),{gain:d}}update(e,t,n,r){if(!this._ctx||!this._enabled)return;this._ctx.state===`suspended`&&this._ctx.resume();let i=`default`;if(r){for(let e of r)if(t.x>=e.xMin&&t.x<=e.xMax&&t.z>=e.zMin&&t.z<=e.zMax){i=e.name;break}}let a=this._ctx.currentTime,o=1.2;if(n===`moon_city`)this._fade(`cityDrone`,i===`Market Square`?.6:.3,o,a),this._fade(`cityTraffic`,i===`East Arcade`||i===`West Alley`?.55:.2,o,a),this._fade(`stationHum`,0,o,a),this._fade(`stationVent`,0,o,a),this._fade(`corridor`,0,o,a),this._fade(`hubHum`,0,o,a);else if(n===`space_station`){let e=i===`North Corridor`||i===`South Corridor`,t=i===`Hub`;this._fade(`stationHum`,t?.7:.35,o,a),this._fade(`stationVent`,.25,o,a),this._fade(`corridor`,e?.5:0,o,a),this._fade(`hubHum`,t?.5:0,o,a),this._fade(`cityDrone`,0,o,a),this._fade(`cityTraffic`,0,o,a)}}_fade(e,t,n,r){let i=this._layers[e];i&&(i.gain.gain.cancelScheduledValues(r),i.gain.gain.linearRampToValueAtTime(t,r+n))}setEnabled(e){if(this._enabled=e,this._masterGain){let t=this._ctx.currentTime;this._masterGain.gain.cancelScheduledValues(t),this._masterGain.gain.linearRampToValueAtTime(e?.18:0,t+.5)}}},Cv=[{icon:`⌨️`,title:`Move`,body:`W A S D to move · Shift to sprint · Space to jump`},{icon:`🎯`,title:`Aim & Shoot`,body:`Mouse to aim · Left-click to fire · Right-click for ADS`},{icon:`🔫`,title:`Weapons`,body:`1 Primary · 2 Pistol · 3 Knife · R to reload · E Ability · Q Ultimate`}],wv=2e4,Tv=6e4,Ev=`moonrangers_visited`,Dv=null,Ov=0,kv=null,Av=null,jv=null,Mv={init(e){jv=e??(()=>{}),window.innerWidth<768?Nv():Pv()}};function Nv(){let e=document.createElement(`div`);e.id=`mobile-block`,e.innerHTML=`
    <div class="mb-card">
      <div style="font-size:3rem;margin-bottom:16px">🌙</div>
      <h2>Moon Rangers FPS</h2>
      <p>This game requires a desktop browser with a mouse and keyboard.</p>
      <p style="color:#4a6080;font-size:12px;margin-top:12px">Come back on a computer!</p>
    </div>
  `,document.body.appendChild(e);let t=document.createElement(`style`);t.textContent=`
    #mobile-block { position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;
                    background:#07080f; }
    .mb-card { text-align:center;padding:40px 32px;max-width:340px;
               font-family:'Nunito',sans-serif;color:#e0e6f0; }
    .mb-card h2 { font-family:'Baloo 2',sans-serif;font-size:1.8rem;color:#7eb8ff;margin-bottom:12px; }
    .mb-card p  { font-size:15px;color:#7a8fb0;line-height:1.5; }
  `,document.head.appendChild(t)}function Pv(){Dv=document.createElement(`div`),Dv.id=`onboarding`,Dv.innerHTML=`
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
  `,document.body.appendChild(Dv);let e=document.createElement(`style`);e.textContent=`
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
  `,document.head.appendChild(e),Fv(0),Iv(),document.getElementById(`ob-skip`).addEventListener(`click`,Lv)}function Fv(e){let t=Cv[e%Cv.length],n=document.getElementById(`ob-tip-box`);n&&(n.style.opacity=`0`,setTimeout(()=>{document.getElementById(`ob-tip-icon`).textContent=t.icon,document.getElementById(`ob-tip-title`).textContent=t.title,document.getElementById(`ob-tip-body`).textContent=t.body,n.style.opacity=`1`},350))}function Iv(){let e=0,t=document.getElementById(`ob-secs`),n=document.getElementById(`ob-bar`);kv=setInterval(()=>{Ov=(Ov+1)%Cv.length,Fv(Ov)},wv),Av=setInterval(()=>{e+=500;let r=Math.max(0,Math.ceil((Tv-e)/1e3));t&&(t.textContent=r),n&&(n.style.width=`${Math.min(100,e/Tv*100)}%`),e>=Tv&&Lv()},500)}function Lv(){if(clearInterval(kv),clearInterval(Av),Dv){let e=Dv;Dv=null,e.style.opacity=`0`,e.style.pointerEvents=`none`,setTimeout(()=>e.remove(),400)}localStorage.setItem(Ev,`1`),jv?.()}var Rv=50,zv=`moonrangers_xp`,Bv=`moonrangers_level`;function Vv(e){return Math.floor(100*Math.max(1,e)**1.4)}function Hv(){return{xp:parseInt(localStorage.getItem(zv)??`0`,10),level:parseInt(localStorage.getItem(Bv)??`1`,10)}}function Uv(e){localStorage.setItem(zv,String(e.xp)),localStorage.setItem(Bv,String(e.level))}var Wv={get level(){return parseInt(localStorage.getItem(Bv)??`1`,10)},get xp(){return parseInt(localStorage.getItem(zv)??`0`,10)},get xpToNext(){return Vv(this.level)},addXP(e){let{xp:t,level:n}=Hv(),r=!1;for(t+=Math.max(0,Math.floor(e));n<Rv&&t>=Vv(n);)t-=Vv(n),n++,r=!0;return n>=Rv&&(n=Rv),Uv({xp:t,level:n}),{level:n,xp:t,xpToNext:Vv(n),leveledUp:r}},matchXp(e=0,t=0,n=!1){return e*15+t*5+(n?50:0)}},Gv=[{label:`Bronze`,min:0,max:899,color:`#cd7f32`},{label:`Silver`,min:900,max:1099,color:`#c0c0c0`},{label:`Gold`,min:1100,max:1299,color:`#ffd700`},{label:`Platinum`,min:1300,max:1499,color:`#44c8f0`},{label:`Diamond`,min:1500,max:1699,color:`#b388ff`},{label:`Moon`,min:1700,max:99999,color:`#fff2a8`}],Kv=`moonrangers_mmr`,qv={get mmr(){return parseInt(localStorage.getItem(Kv)??`1000`,10)},setMmr(e){let t=this.mmr;return localStorage.setItem(Kv,String(Math.max(0,Math.min(99999,Math.round(e))))),{prev:t,current:this.mmr}},getRank(e=this.mmr){return Gv.find(t=>e>=t.min&&e<=t.max)??Gv[0]},updateBadge(){let e=document.getElementById(`rank-badge`);if(!e){e=document.createElement(`div`),e.id=`rank-badge`;let t=document.getElementById(`rs-tools`);t&&t.prepend(e)}let t=this.getRank();e.textContent=t.label,e.style.background=t.color+`22`,e.style.color=t.color,e.style.border=`1px solid ${t.color}55`},showRankChange(e,t){let n=this.getRank(e),r=this.getRank(t),i=r.min>n.min,a=r.max<n.max,o=null;if(i&&(o=`↑ PROMOTED to ${r.label}!`),a&&(o=`↓ Dropped to ${r.label}`),!o)return;let s=document.createElement(`div`);s.textContent=o,s.style.cssText=`position:fixed;bottom:100px;left:50%;transform:translateX(-50%);
      background:rgba(0,0,0,0.85);color:${r.color};padding:10px 24px;border-radius:10px;
      font:700 15px sans-serif;z-index:980;opacity:1;transition:opacity 0.5s;`,document.body.appendChild(s),setTimeout(()=>{s.style.opacity=`0`,setTimeout(()=>s.remove(),600)},3500)}},Jv=`moonrangers_challenges_progress`,Yv=[{id:`kills_5`,event:`kill`,goal:5,label:`Get 5 kills in matches`,xp:50,fp:10},{id:`wins_2`,event:`win`,goal:2,label:`Win 2 matches`,xp:75,fp:15},{id:`headshots_3`,event:`headshot`,goal:3,label:`Get 3 headshots`,xp:40,fp:10},{id:`matches_3`,event:`match_start`,goal:3,label:`Play 3 matches`,xp:60,fp:10},{id:`ults_5`,event:`ult_used`,goal:5,label:`Use your Ultimate 5 times`,xp:50,fp:10},{id:`double_3`,event:`double_kill`,goal:3,label:`Get 3 Double Kills`,xp:80,fp:20}],Xv={id:`play_10`,event:`match_start`,goal:10,label:`Play 10 matches`,xp:300,fp:50};function Zv(){let e=new Date;return e.setUTCHours(0,0,0,0),e.getTime()}function Qv(){let e=new Date,t=e.getUTCDay(),n=t===0?-6:1-t;return e.setUTCDate(e.getUTCDate()+n),e.setUTCHours(0,0,0,0),e.getTime()}function $v(){let e=Math.floor(Date.now()/864e5),t=[];for(let n=0;n<3;n++)t.push(Yv[(e+n)%Yv.length]);return t}function ey(){try{return JSON.parse(localStorage.getItem(Jv)??`{}`)}catch{return{}}}function ty(e){localStorage.setItem(Jv,JSON.stringify(e))}var ny={getDailies(){return $v()},getWeekly(){return Xv},progress(e,t=1){let n=ey(),r=Zv(),i=Qv();for(let i of $v()){if(i.event!==e)continue;let a=`daily_${i.id}_${r}`;if(n[a+`_done`])continue;let o=(n[a]??0)+t;n[a]=o,o>=i.goal?(n[a+`_done`]=1,ty(n),ry(i)):ty(n)}let a=Xv;if(a.event===e){let e=`weekly_${a.id}_${i}`;if(!n[e+`_done`]){let r=(n[e]??0)+t;n[e]=r,r>=a.goal?(n[e+`_done`]=1,ty(n),ry(a)):ty(n)}}},getProgressFor(e,t=!1){let n=ey(),r=t?Qv():Zv(),i=`${t?`weekly`:`daily`}_${e.id}_${r}`;return{current:n[i]??0,goal:e.goal,done:!!n[i+`_done`]}}};async function ry(e){let t=document.createElement(`div`);t.textContent=`✅ Challenge complete: ${e.label} (+${e.fp} Fox Points)`,t.style.cssText=`position:fixed;bottom:80px;left:50%;transform:translateX(-50%);
    background:rgba(0,0,0,0.88);color:#7eb8ff;padding:10px 22px;border-radius:10px;
    font:700 13px sans-serif;z-index:970;opacity:1;transition:opacity 0.5s;white-space:nowrap;`,document.body.appendChild(t),setTimeout(()=>{t.style.opacity=`0`,setTimeout(()=>t.remove(),600)},4e3),Qp.isConnected&&await Qp.api(`/api/game/challenge-complete`,{method:`POST`,body:{challenge_id:e.id}})}var iy=null,ay=!1;function oy(e,t){return Math.min(100,Math.round(e/t*100))}function sy(e,t){let{current:n,goal:r,done:i}=ny.getProgressFor(e,t),a=oy(n,r),o=t?`Weekly`:`Daily`,s=t?`#b388ff`:`#7eb8ff`;return`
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
  `}function cy(){if(!iy)return;let e=ny.getDailies(),t=ny.getWeekly();iy.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <span style="font:700 15px sans-serif;color:#fff">Challenges</span>
      <span style="font:500 11px sans-serif;color:#666">C to close</span>
    </div>
    <div style="font:600 11px sans-serif;color:#7eb8ff;letter-spacing:0.5px;
      text-transform:uppercase;margin-bottom:10px">Daily</div>
    ${e.map(e=>sy(e,!1)).join(``)}
    <div style="font:600 11px sans-serif;color:#b388ff;letter-spacing:0.5px;
      text-transform:uppercase;margin:14px 0 10px">Weekly</div>
    ${sy(t,!0)}
  `}var ly={init(){iy=document.createElement(`div`),iy.id=`challenge-panel`,iy.style.cssText=`
      display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      width:320px;background:rgba(10,10,18,0.95);border:1px solid #333;
      border-radius:14px;padding:20px;z-index:950;
      box-shadow:0 8px 32px rgba(0,0,0,0.7);backdrop-filter:blur(6px);
    `,document.body.appendChild(iy),document.addEventListener(`keydown`,e=>{e.code===`KeyC`&&!e.repeat&&!uy()&&!document.pointerLockElement&&(ay?this.hide():this.show())})},show(){iy&&(cy(),iy.style.display=`block`,ay=!0)},hide(){iy&&(iy.style.display=`none`,ay=!1)},refresh(){ay&&cy()}};function uy(){let e=document.activeElement;return e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)}var dy={0:`#7eb8ff`,1:`#ff7e7e`},fy=8,py=6e3,my=null,hy=0,gy=null,_y=null,vy=null,yy=!1,by={init(e,t){my=e,hy=t??0,gy=document.createElement(`div`),gy.id=`chat-ui`,gy.style.cssText=`
      position:fixed;bottom:48px;left:12px;width:300px;
      display:flex;flex-direction:column;gap:2px;z-index:940;pointer-events:none;
    `,document.body.appendChild(gy),vy=document.createElement(`div`),vy.id=`chat-messages`,vy.style.cssText=`display:flex;flex-direction:column;gap:2px;`,gy.appendChild(vy),_y=document.createElement(`input`),_y.id=`chat-input`,_y.maxLength=120,_y.placeholder=`Say something...`,_y.style.cssText=`
      display:none;margin-top:4px;padding:5px 10px;border-radius:6px;
      background:rgba(0,0,0,0.7);color:#fff;border:1px solid #444;
      font:13px sans-serif;outline:none;pointer-events:auto;width:100%;box-sizing:border-box;
    `,gy.appendChild(_y),document.addEventListener(`keydown`,e=>{e.code===`Enter`&&!e.repeat&&(yy?Cy():xy()),e.code===`Escape`&&yy&&Sy()})},receive(e,t,n){let r=document.createElement(`div`),i=dy[n??0]??`#ccc`;for(r.style.cssText=`
      background:rgba(0,0,0,0.6);padding:3px 8px;border-radius:5px;
      font:12px sans-serif;color:${i};opacity:1;transition:opacity 0.5s;
      pointer-events:none;
    `,r.textContent=`[${e}] ${t}`,vy.appendChild(r);vy.children.length>fy;)vy.removeChild(vy.firstChild);setTimeout(()=>{r.style.opacity=`0`,setTimeout(()=>r.parentNode&&vy.removeChild(r),600)},py)}};function xy(){yy=!0,_y.style.display=`block`,_y.value=``,_y.focus()}function Sy(){yy=!1,_y.style.display=`none`,_y.value=``}function Cy(){let e=_y.value.trim();Sy(),e&&my&&(my(e),by.receive(`You`,e,hy))}var wy={go:`▶ Go`,enemy:`! Enemy`,help:`? Help`,defend:`⬡ Defend`},Ty={go:`#7eb8ff`,enemy:`#ff7e7e`,help:`#ffdd44`,defend:`#88ff88`},Ey=5,Dy=null,Oy=null,ky=null,Ay=[],jy=[];function My(e,t){let n=new B(Ty[e]??`#fff`),r=new j(.25,8,8),i=new z({color:n,transparent:!0,opacity:.9}),a=new R(r,i);return a.position.copy(t).setY(t.y+1.5),a}function Ny(){let e=new qe;e.setFromCamera({x:0,y:0},Oy);let t=e.intersectObjects(Ay,!0);if(t.length>0)return t[0].point;let n=new N;return Oy.getWorldDirection(n),Oy.position.clone().addScaledVector(n,30)}var Py={init(e,t,n,r){Dy=e,Oy=t,Ay=n,ky=r,document.addEventListener(`keydown`,e=>{e.code===`KeyG`&&!e.repeat&&!Fy()&&this.placePing(`go`)}),document.addEventListener(`mousedown`,e=>{e.button===1&&(e.preventDefault(),this.placePing(`enemy`))})},placePing(e=`go`){if(!Dy||!Oy)return;let t=Ny(),n=My(e,t);Dy.add(n),jy.push({mesh:n,life:Ey}),ky?.(e,t.x,t.z),this._showHUD(e)},receiveRemote(e,t,n,r){if(!Dy)return;let i=My(e,new N(t,0,n));Dy.add(i),jy.push({mesh:i,life:Ey}),this._showHUD(e,r)},update(e){for(let t=jy.length-1;t>=0;t--){let n=jy[t];n.life-=e,n.life<=0?(Dy.remove(n.mesh),n.mesh.geometry.dispose(),n.mesh.material.dispose(),jy.splice(t,1)):n.mesh.material.opacity=Math.min(.9,n.life)}},_showHUD(e,t=null){let n=document.getElementById(`ping-hud`);n||(n=document.createElement(`div`),n.id=`ping-hud`,n.style.cssText=`
        position:fixed;top:38%;left:50%;transform:translateX(-50%);
        font:700 14px sans-serif;padding:5px 14px;border-radius:8px;
        background:rgba(0,0,0,0.7);opacity:0;transition:opacity 0.2s;pointer-events:none;
        z-index:930;
      `,document.body.appendChild(n));let r=wy[e]??e,i=Ty[e]??`#fff`;n.textContent=t?`${t}: ${r}`:r,n.style.color=i,n.style.opacity=`1`,clearTimeout(n._t),n._t=setTimeout(()=>{n.style.opacity=`0`},2e3)}};function Fy(){let e=document.activeElement;return e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)}var Iy=!1,Ly={async start(e){return console.info(`[VoiceChat] Voice chat is not yet enabled.
To enable: set VITE_COTURN_URL in .env to your TURN server URL.
Free TURN servers: https://www.metered.ca/tools/openrelay/ (for testing only)
Production: deploy coturn on Oracle Cloud or use Twilio TURN.`),!1},stop(){Iy=!1},get isActive(){return Iy}},Ry=`moonrangers_settings_full`,zy={renderScale:1,fov:90,masterVolume:1,sfxVolume:.7,musicVolume:.38,announcerVolume:.8,mouseSensitivity:1,invertY:!1,colorblindMode:`none`,subtitles:!1,reducedMotion:!1,streamerMode:!1},By=null,Vy=!1,Hy={...zy},Uy=null,Wy=null;function Gy(){try{let e=localStorage.getItem(Ry),t=JSON.parse(e??`{}`);if(e===null){let e=e=>{let t=localStorage.getItem(e);return t===null?void 0:Math.max(0,Math.min(1,parseInt(t,10)/100))};for(let[n,r]of[[`vol_music`,`musicVolume`],[`vol_sfx`,`sfxVolume`],[`vol_announcer`,`announcerVolume`]]){let i=e(n);i!==void 0&&Number.isFinite(i)&&(t[r]=i)}}Hy={...zy,...t},delete Hy.motionBlur}catch{Hy={...zy}}}function Ky(){localStorage.setItem(Ry,JSON.stringify(Hy))}function qy(e){let t={none:``,deuteranopia:`url(#deuteranopia-filter)`,protanopia:`url(#protanopia-filter)`};if(document.body.style.filter=t[e]??``,!document.getElementById(`colorblind-svg`)&&e!==`none`){let e=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);e.id=`colorblind-svg`,e.setAttribute(`style`,`position:absolute;width:0;height:0`),e.innerHTML=`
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
      </defs>`,document.body.insertBefore(e,document.body.firstChild)}}function Jy(e,t){return`<div style="display:flex;justify-content:space-between;align-items:center;
    margin-bottom:12px;gap:12px">
    <span style="font:400 12px sans-serif;color:#aaa;flex:1">${e}</span>
    <div style="flex:0 0 auto">${t}</div>
  </div>`}function Yy(e,t,n,r,i,a=1){return`<div style="display:flex;align-items:center;gap:6px">
    <input type="range" id="${e}" min="${t}" max="${n}" step="${r}" value="${i}"
      style="width:120px;accent-color:#7eb8ff">
    <span id="${e}-val" style="font:500 11px sans-serif;color:#7eb8ff;min-width:32px">
      ${Number(i).toFixed(a)}
    </span>
  </div>`}function Xy(e,t){return`<input type="checkbox" id="${e}" ${t?`checked`:``}
    style="width:16px;height:16px;accent-color:#7eb8ff">`}function Zy(e,t,n){return`<select id="${e}" style="background:#1a1a2e;color:#fff;border:1px solid #444;
    border-radius:5px;padding:3px 6px;font:12px sans-serif">${t.map(([e,t])=>`<option value="${e}" ${e===n?`selected`:``}>${t}</option>`).join(``)}</select>`}function Qy(e){let t=Hy;switch(e){case`graphics`:return`
        ${Jy(`Render Scale`,Yy(`s-renderscale`,.5,2,.1,t.renderScale))}
        ${Jy(`Field of View`,Yy(`s-fov`,60,120,1,t.fov,0))}
      `;case`audio`:return`
        ${Jy(`Master Volume`,Yy(`s-mastervol`,0,1,.05,t.masterVolume))}
        ${Jy(`SFX Volume`,Yy(`s-sfxvol`,0,1,.05,t.sfxVolume))}
        ${Jy(`Music Volume`,Yy(`s-musicvol`,0,1,.05,t.musicVolume))}
        ${Jy(`Announcer Volume`,Yy(`s-announcervol`,0,1,.05,t.announcerVolume))}
      `;case`controls`:return`
        ${Jy(`Mouse Sensitivity`,Yy(`s-sensitivity`,.1,5,.1,t.mouseSensitivity))}
        ${Jy(`Invert Y Axis`,Xy(`s-inverty`,t.invertY))}
      `;case`accessibility`:return`
        ${Jy(`Colorblind Mode`,Zy(`s-colorblind`,[[`none`,`None`],[`deuteranopia`,`Deuteranopia (Green-Blind)`],[`protanopia`,`Protanopia (Red-Blind)`]],t.colorblindMode))}
        ${Jy(`Subtitles`,Xy(`s-subtitles`,t.subtitles))}
        ${Jy(`Reduce Motion`,Xy(`s-reducedmotion`,t.reducedMotion))}
        ${Jy(`Streamer Mode`,Xy(`s-streamer`,t.streamerMode))}
      `;default:return``}}function $y(e,t,n=1){let r=document.getElementById(e);r&&r.addEventListener(`input`,()=>{Hy[t]=parseFloat(r.value);let i=document.getElementById(e+`-val`);i&&(i.textContent=Number(r.value).toFixed(n))})}function eb(e,t){let n=document.getElementById(e);n&&n.addEventListener(`change`,()=>{Hy[t]=n.checked})}function tb(e,t){let n=document.getElementById(e);n&&n.addEventListener(`change`,()=>{Hy[t]=n.value})}function nb(e=`graphics`){let t=[`graphics`,`audio`,`controls`,`accessibility`].map(t=>{let n=t===e;return`<button data-tab="${t}" style="padding:6px 14px;border-radius:6px;border:none;cursor:pointer;
      background:${n?`#7eb8ff22`:`transparent`};color:${n?`#7eb8ff`:`#888`};
      font:${n?`700`:`500`} 12px sans-serif;transition:all 0.15s">
      ${t.charAt(0).toUpperCase()+t.slice(1)}</button>`}).join(``);By.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <span style="font:700 15px sans-serif;color:#fff">Settings</span>
      <button id="fs-close" style="background:none;border:none;color:#888;font:700 18px sans-serif;
        cursor:pointer;line-height:1">×</button>
    </div>
    <div style="display:flex;gap:4px;margin-bottom:16px;border-bottom:1px solid #222;padding-bottom:10px">
      ${t}
    </div>
    <div id="fs-content">
      ${Qy(e)}
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">
      <button id="fs-reset" style="padding:7px 16px;border-radius:7px;border:1px solid #444;
        background:transparent;color:#888;font:500 12px sans-serif;cursor:pointer">Reset</button>
      <button id="fs-apply" style="padding:7px 16px;border-radius:7px;border:none;
        background:#7eb8ff;color:#0a0a12;font:700 12px sans-serif;cursor:pointer">Apply</button>
    </div>
  `,By.querySelectorAll(`[data-tab]`).forEach(e=>{e.addEventListener(`click`,()=>nb(e.dataset.tab))}),document.getElementById(`fs-close`)?.addEventListener(`click`,()=>rb.close()),document.getElementById(`fs-reset`)?.addEventListener(`click`,()=>{Hy={...zy},nb(e)}),document.getElementById(`fs-apply`)?.addEventListener(`click`,()=>{Ky(),qy(Hy.colorblindMode),Uy?.(Hy),rb.close()}),$y(`s-renderscale`,`renderScale`),$y(`s-fov`,`fov`,0),$y(`s-mastervol`,`masterVolume`),$y(`s-sfxvol`,`sfxVolume`),$y(`s-musicvol`,`musicVolume`),$y(`s-announcervol`,`announcerVolume`),$y(`s-sensitivity`,`mouseSensitivity`),eb(`s-inverty`,`invertY`),tb(`s-colorblind`,`colorblindMode`),eb(`s-subtitles`,`subtitles`),eb(`s-reducedmotion`,`reducedMotion`),eb(`s-streamer`,`streamerMode`)}var rb={get settings(){return{...Hy}},init(e){Gy(),qy(Hy.colorblindMode),Uy=e??null,Uy?.(Hy),By=document.createElement(`div`),By.id=`full-settings-panel`,By.style.cssText=`
      display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      width:380px;background:rgba(10,10,18,0.97);border:1px solid #333;
      border-radius:14px;padding:20px;z-index:980;
      box-shadow:0 8px 32px rgba(0,0,0,0.8);backdrop-filter:blur(8px);
    `,document.body.appendChild(By)},open(e=`graphics`,t){By&&(Wy=t??null,nb(e),By.style.display=`block`,Vy=!0)},close(){if(!By)return;By.style.display=`none`,Vy=!1;let e=Wy;Wy=null,e?.()},toggle(){Vy?this.close():this.open()},get isOpen(){return Vy}},Z=new p;Z.background=new B(197384);var ib=new na({antialias:!1});ib.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),ib.setSize(window.innerWidth,window.innerHeight),ib.shadowMap.enabled=!0,ib.shadowMap.type=1,document.body.appendChild(ib.domElement);var Q=new pe(90,window.innerWidth/window.innerHeight,.05,600),ab=new wm(ib,Z,Q);Us(Z.environment),new xv(ib,ab);var ob=!1,sb=null,cb=[],lb=[],ub=null,db=[],fb=document.getElementById(`lock-overlay`),pb=document.getElementById(`damage-vignette`),mb=document.getElementById(`callout-label`),hb=document.getElementById(`match-timer`),$=new Ls(Q,fb),gb=new D_(Q);$.gunFeel=gb,gb.onReloadStart=e=>{e?Fp.reload():Fp.reloadEnergy()},Z.add($.root);var _b=new pp,vb=()=>_b.getLocalPlayer()?.team??0,yb=null,bb=[`rifleman`,`sniper`,`cqb`,`tank`,`healer`];zs(e=>e.team===vb());var xb=document.getElementById(`ammo`),Sb=document.getElementById(`reload-bar`),Cb=document.getElementById(`hit-marker`),wb=document.getElementById(`crosshair`),Tb=document.getElementById(`score-a`),Eb=document.getElementById(`score-b`),Db=document.getElementById(`kill-feed`),Ob=document.getElementById(`weapon-name`),kb=document.getElementById(`spin-bar-wrap`),Ab=document.getElementById(`spin-bar`),jb=document.getElementById(`abil-e-name`),Mb=document.getElementById(`abil-e-bar`),Nb=document.getElementById(`abil-q-name`),Pb=document.getElementById(`abil-q-bar`),Fb=document.getElementById(`ult-ready-label`),Ib=document.getElementById(`slot-e`),Lb=document.getElementById(`slot-q`),Rb=document.getElementById(`overshield-bar`),zb=document.getElementById(`scope-overlay`),Bb=0,Vb=10,Hb=0,Ub=5,Wb=`rifleman`,Gb=`ranger_rifle`,Kb=`primary`,qb={eclipse_rifle:`Eclipse Rifle`,ranger_rifle:`Ranger Rifle`,meteor_minigun:`Meteor Minigun`,moon_sniper:`Moon Sniper`,moon_shotgun:`Moon Shotgun`,star_gun:`Star Gun`,moon_rifle:`Moon Rifle`,crater_maker:`Crater Maker`,moon_pistol:`Moon Pistol`,lifeline_carbine:`Lifeline Carbine`,nebula_beam:`Nebula Beam`,void_cannon:`Void Cannon`,space_knife:`Space Knife`},Jb={ranger_rifle:Ec,eclipse_rifle:Rc,meteor_minigun:ul,moon_sniper:pl,moon_shotgun:gl,star_gun:yl,moon_rifle:Sl,crater_maker:Dl,moon_pistol:Al,lifeline_carbine:Ll,nebula_beam:Bl,void_cannon:Gl,space_knife:Xl},Yb=e=>e===`meteor_minigun`||e===`void_cannon`;function Xb(e,t,n,r,i){let a=new(Jb[e]??Ec)(t,n,r,i);return a.view?.model.applySkin(X.skin(e)),a}var Zb=[],Qb=new Vh(Z,5),$b=0,ex=0,tx=0,nx=0,rx=!1,ix=!1,ax=!1;document.addEventListener(`mousemove`,e=>{$.locked&&!$.dead&&($b+=e.movementX*25e-5)});function ox(){let e=$.weapon?.view;if(!e)return;let t=m_($.weapon);e.model.setAttachments(f_.equipped(t)),e.muzzle.position.x=e.model.muzzleX,e.model.setMastered(f_.level(t)>=10)}function sx(e){ex+=($b-ex)*Math.min(e*9,1),$b*=.008**e,$.pitchObj.rotation.z=-Math.max(-.075,Math.min(.075,ex)),nx+=(0-nx)*Math.min(e*11,1),Q.position.z=nx;let t=Math.hypot($.velocity.x,$.velocity.z);$.onGround&&t>.8?(tx+=e*8.5,Q.position.y=Math.sin(tx)*.008):Q.position.y+=(0-Q.position.y)*Math.min(e*10,1);let n=$.weapon?.view;if(n){let r=$.weapon;n.ready||(n.ready=!0,ox()),nx=0,n.update(e,{ads:gb.adsProgress,ammo:r.ammo,mag:r.magSize,reloading:r.reloading,reload:r.reloadProgress,tactical:r._gfTactical,sprinting:$.isSprinting,speed:t,onGround:$.onGround,yaw:$.root.rotation.y,firing:$._firing,spin:r.spinProgress,charge:r.charge,reducedMotion:Px})}let r=$.weapon?.reloading??!1;if(rx&&!r&&$.weapon){let e=new N;Q.getWorldPosition(e);let t=new N;Q.getWorldDirection(t),cx(e.clone().addScaledVector(t,.65),$.weapon.energyColor??65518,5,2,.18),Fp.reloadEnergy()}rx=r;let i=m_($.weapon)===`MeteorMinigun`&&($.weapon._triggerHeld??!1)&&!$.weapon.reloading;i&&!ix&&Fp.minigunSpinUp(),ix=i;let a=m_($.weapon)===`MoonSniper`&&$.isADS;a&&!ax&&Fp.sniperCharge(),ax=a;let o=CS(e),s=$.dead?0:$.weapon?.charge??0;Fp.hum(o?.5:s*.8,o?190:90+s*260)}function cx(e,t,n,r,i){let a=Qb.grab(t,n,r,e);Zb.push({handle:a,intensity:n,age:0,duration:i})}var lx=60;function ux(){for(;Mx.length>lx;)Mx.shift().onRemove?.()}var dx={EclipseRifle:{r:.012,len:.34,speed:430,glowDist:3.5,glowInt:5},RangerRifle:{r:.013,len:.42,speed:480,glowDist:3.5,glowInt:5},MoonRifle:{r:.02,len:.52,speed:420,glowDist:4,glowInt:6},StarGun:{r:.008,len:.24,speed:560,glowDist:2.5,glowInt:4},MoonShotgun:{r:.01,len:.26,speed:500,glowDist:2.8,glowInt:4},CraterMaker:{r:.015,len:.36,speed:460,glowDist:3.5,glowInt:6},MeteorMinigun:{r:.014,len:.36,speed:440,glowDist:3.2,glowInt:5},MoonSniper:{r:.007,len:.8,speed:700,glowDist:4,glowInt:7,linger:!0},MoonPistol:{r:.009,len:.28,speed:490,glowDist:3,glowInt:5},LifelineCarbine:{r:.011,len:.36,speed:500,glowDist:3.2,glowInt:5}},fx=new Map,px=new Map;function mx(e,t){return fx.has(e)||fx.set(e,new f(t.r,t.r,t.len,5)),fx.get(e)}function hx(e){return px.has(e)||px.set(e,new z({color:e})),px.get(e)}function gx(e,t,n=7){for(let r=0;r<n;r++){let n=new N((Math.random()-.5)*2,(Math.random()-.5)*2,(Math.random()-.5)*2).normalize(),r=.12+Math.random()*.16,a=e.clone().addScaledVector(n,r),o=new ft().setFromPoints([e,a]),s=new i({color:t}),c=new le(o,s);Z.add(c);let l=.08+Math.random()*.06;Mx.push({mesh:c,age:0,maxAge:l,update(){},onRemove(){Z.remove(c),o.dispose(),s.dispose()}})}ux()}var _x=[];function vx(e,t){let n=new Ne(.04,.12,8),r=new z({color:t,transparent:!0,opacity:.55,side:2}),i=new R(n,r),a=new N;Q.getWorldPosition(a);let o=e.clone().sub(a).normalize().negate();i.quaternion.setFromUnitVectors(new N(0,0,1),o),i.position.copy(e).addScaledVector(o,-.02),Z.add(i);let s={mesh:i,age:0,maxAge:4,update(){let e=4-this.age;e<1&&(r.opacity=e/1*.55)},onRemove(){Z.remove(i),n.dispose(),r.dispose()}};for(Mx.push(s),_x.push(s);_x.length>15;){let e=_x.shift();e.maxAge=0}}function yx(e,{muzzle:t=!0}={}){let n=new N;Q.getWorldPosition(n);let r=new N;Q.getWorldDirection(r);let a=$.weapon?.view,o=a?a.muzzleWorld():n.clone().addScaledVector(r,.5),s=e.point?e.point.clone():n.clone().addScaledVector(r,300),c=s.clone().sub(o),l=c.length()||.001;c.normalize();let u=m_($.weapon)||`RangerRifle`,d=dx[u]??dx.RangerRifle,f=$.weapon?.energyColor??65518,p=mx(u,d),m=hx(f),h=new R(p,m);h.position.copy(o),h.quaternion.setFromUnitVectors(new N(0,1,0),c),Z.add(h);let g=Qb.grab(f,d.glowInt,d.glowDist,o);t&&cx(o,f,4,2,.04);let _=u!==`MeteorMinigun`&&u!==`StarGun`;if(e.hit){let t=e.isHeadshot?16768256:f;cx(s,t,e.isHeadshot?22:u===`MoonSniper`?18:13,4,.22),_&&gx(s,t),e.dummy||vx(s,f)}let v=d.speed,y=l/v+.02,b=o.clone(),x=!1;Mx.push({mesh:h,age:0,maxAge:y,update(e){let t=Math.min(this.age*v,l);if(b.copy(o).addScaledVector(c,t),h.position.copy(b),g.owns()&&g.light.position.copy(b),!x&&d.linger&&t>=l-v*.05){x=!0;let e=new ft().setFromPoints([o,s]),t=new i({color:f,transparent:!0,opacity:.55}),n=new le(e,t);Z.add(n);let r=.4;Mx.push({mesh:n,age:0,maxAge:r,update(){t.opacity=.55*(1-this.age/r)},onRemove(){Z.remove(n),e.dispose(),t.dispose()}}),ux()}},onRemove(){Z.remove(h),g.release()}}),ux()}function bx(e){let t=new N;Q.getWorldPosition(t);let n=new N;Q.getWorldDirection(n);let r=e.isHeadshot?16768256:65450;if([-.28,0,.28].forEach(e=>{let a=new N().crossVectors(n,new N(0,1,0)).normalize(),o=n.clone().addScaledVector(a,Math.sin(e)).normalize(),s=t.clone().addScaledVector(n,.3),c=[s,s.clone().addScaledVector(o,1.8)],l=new ft().setFromPoints(c),u=new i({color:r,linewidth:2}),d=new le(l,u);Z.add(d),Mx.push({mesh:d,age:0,maxAge:.12,update(){},onRemove(){Z.remove(d),l.dispose(),u.dispose()}})}),e.hit&&e.point){let t=e.isHeadshot?16768256:65450,n=e.isHeadshot?18:10;cx(e.point,t,n,2,.18)}}var xx=new f(.038,.038,.9,5),Sx=new z({color:16720384});function Cx(e,t,n,r,i=null,a=null){let o=t.clone().sub(e),s=o.length()||.001;if(o.normalize(),!n){let e=new N().crossVectors(o,new N(0,1,0)).normalize(),t=(Math.random()<.5?1:-1)*(.3+Math.random()*.3);o.addScaledVector(e,t),o.y+=(Math.random()-.5)*.12,o.normalize()}let c=new R(xx,Sx);c.position.copy(e),c.quaternion.setFromUnitVectors(new N(0,1,0),o),Z.add(c);let l=Qb.grab(16724736,7,6,e),u=(s+18)/55;if(!n&&ub){let t=ub.trace(e,o,s+18);t&&(u=t.distance/55,setTimeout(()=>ub?.shot(e,t.point,20),u*1e3))}let d=!1,f=e.clone();Mx.push({mesh:c,age:0,maxAge:u,update(e){if(f.addScaledVector(o,55*e),c.position.copy(f),l.owns()&&l.light.position.copy(f),n&&!d){if(i){let e=i.root.position.clone();e.y+=1.2,f.distanceTo(e)<.9&&(d=!0,i.takeDamage(r,!1)&&yb?.recordKill(a,i))}else{let e=$.root.position.clone().setY(1);f.distanceTo(e)<.9&&(d=!0,kx=a,$.killcamTarget=a??null,$.takeDamage(r,a?.botName??`Enemy`,a?._root?.position?.clone()??f.clone()))}}},onRemove(){Z.remove(c),l.release()}})}var wx=new Map;function Tx(e){let t=wx.get(e);t&&(wx.delete(e),Ex(t))}function Ex(e){Z.remove(e.root);let t=new Set(e.getMeshes());for(let e=cb.length-1;e>=0;e--)t.has(cb[e])&&cb.splice(e,1);let n=lb.indexOf(e);n>=0&&lb.splice(n,1)}function Dx(){if(!_b.room||!sb){for(let e of[...wx.keys()])Tx(e);return}let e=new Set;for(let t of _b.getRemoteHumans()){e.add(t.id);let n=wx.get(t.id);if(!n){n=new as(Z,t.x,t.z,t.role,cb),n.setNetDriven(t.id),n.botName=t.name,n.team=-1,n.losBlockers=sb.hitObjects;let e=n.takeDamage.bind(n);n.takeDamage=(r,i)=>(!n.alive||Bs(n)||(_b.sendHit(t.id,wo.scale(r,n._x,n._z)),e(0,i)),!1),n.getMeshes().forEach(e=>cb.push(e)),wx.set(t.id,n)}lb.includes(n)||lb.push(n),cb.includes(n.body)||n.getMeshes().forEach(e=>cb.push(e)),n.team!==t.team&&(n.team=t.team,n.applyTeamColor(t.team===0?0:1)),n.pushNetState(t.x,t.y,t.z,t.yaw,t.crouch,t.alive),n.health=t.hp,n._bar.scale.x=Math.max(.01,t.hp/(t.maxHp||100))}for(let t of[...wx.keys()])e.has(t)||Tx(t)}function Ox({id:e,ox:t,oy:n,oz:r,dx:i,dy:a,dz:o}){let s=new N(t,n,r),c=new N(i,a,o),l=new qe(s,c,.5,120);l.layers.enable(1);let u=l.intersectObjects(sb?.hitObjects??[],!1)[0],d=u?u.distance:120,p=wx.get(e)?.team===vb()?5614335:16724770,m=new f(.03,.03,1.1,5),h=new z({color:p}),g=new R(m,h);g.quaternion.setFromUnitVectors(new N(0,1,0),c),g.position.copy(s),Z.add(g),Mx.push({mesh:g,age:0,maxAge:d/90,update(){g.position.copy(s).addScaledVector(c,90*this.age)},onRemove(){Z.remove(g),m.dispose(),h.dispose()}}),s.distanceTo($.root.position)<40&&Fp.incomingShot?.()}_b.onDamaged=({amount:e,by:t,x:n,z:r,lethal:i})=>{let a=new N(n,1,r);$.killcamTarget=null,i?($._iframes=0,$.takeDamage($.hp+($.overshield??0)+999,t,a)):$.takeDamage(e,t,a)},_b.onShot=e=>Ox(e),_b.onPosCorrect=({x:e,y:t,z:n})=>{$.root.position.set(e,t,n),$.velocity.set(0,0,0)};var kx=null;$.onDeath=()=>{Ux.onDeath();let e=$.killcamTarget,t=document.getElementById(`killed-by`);if(t&&e&&e.alive!==void 0){let n=Math.max(0,Math.round(e.health));t.innerHTML=``,t.append(`KILLED BY ${String(e.botName??`Enemy`).toUpperCase()}`);let r=document.createElement(`div`);r.className=`killcam-sub`,r.textContent=`${gp(e.role).toUpperCase()} · ${n} HP LEFT`,t.append(r)}yb?.recordKill(kx,`player`),kx=null,_b.room&&_b.sendDied()},$.onRespawn=()=>{_b.room&&_b.sendSpawned()},$.onShot=e=>{let t=m_($.weapon);switch(t){case`RangerRifle`:Fp.rifleShot();break;case`EclipseRifle`:Fp.eclipseShot();break;case`MoonRifle`:Fp.moonRifleShot();break;case`StarGun`:Fp.starGunShot();break;case`MoonShotgun`:Fp.shotgunBlast();break;case`CraterMaker`:Fp.craterBlast();break;case`MeteorMinigun`:Fp.minigunFire();break;case`MoonSniper`:Fp.sniperCrack();break;case`MoonPistol`:Fp.pistolPop();break;case`LifelineCarbine`:Fp.carbineShot();break;case`NebulaBeam`:break;case`VoidCannon`:Fp.voidShot();break;case`SpaceKnife`:e.hit?Fp.knifeHit():Fp.knifeSwing();break;default:Fp.gunshot()}if(_b.room&&!e.slash){let n=Q.getWorldPosition(new N),r=e.point??e.to??e.bolts?.[0]?.point??null,i=r?r.clone().sub(n):Q.getWorldDirection(new N);i.lengthSq()>1e-6&&_b.sendShot(n,i.normalize(),t)}if(ub&&!e.slash){let n=Q.getWorldPosition(new N),r=Ax[t]??25;for(let t of e.bolts??[e])t.point&&!t.dummy&&ub.shot(n,t.point,r)}e.slash?bx(e):e.launch?hS(e.launch):e.beam?SS(e):e.bolts?e.bolts.forEach((e,t)=>yx(e,{muzzle:t===0})):yx(e)};var Ax={MoonSniper:110,MoonRifle:40,MeteorMinigun:14,MoonShotgun:16,StarGun:16,MoonPistol:28,NebulaBeam:9},jx=[],Mx=[],Nx=90,Px=!1;function Fx(e,t){Qg.shake(e,t)}var Ix=0;function Lx(e,t){Cb.className=`visible`+(t?` kill`:e?` head`:``),Ix=t?.45:e?.28:.18,wb.classList.add(`hit-flash`),setTimeout(()=>wb.classList.remove(`hit-flash`),90),e?Fp.hitHead():Fp.hitBody(),t?Fp.killConfirm(e):e?Fp.hitMarkerHead():Fp.hitMarker()}$.onHit=e=>{let t=e.hits?.length>0?e.hits:[e],n=t.filter(e=>e.dummy&&!Bs(e.dummy));if(n.length===0){let e=t.find(e=>!e.dummy&&e.point);e&&cx(e.point,16755268,3,2,.12);return}let r=n.some(e=>e.isHeadshot),i=n.filter(e=>e.killed);for(let e of n)e.point&&cx(e.point,e.isHeadshot?16768256:65518,e.isHeadshot?14:8,e.isHeadshot?5:3,e.isHeadshot?.35:.22);Lx(r,i.length>0),r&&ny.progress(`headshot`),i.some(e=>e.isHeadshot)&&(ZS(`HEADSHOT`,`#ffdd00`,.9),sg.call(`headshot`,0));for(let e of i)Wx(e.dummy,e.point);let a=m_($.weapon);a&&a!==`SpaceKnife`&&Rx(a,n.length,i.length,i.filter(e=>e.isHeadshot).length)};function Rx(e,t,n,r=0){let i=f_.addXP(e,Math.min(t,e_.maxHitsPerShot)*e_.hit+n*e_.kill+r*e_.headshotKill);if(!i.leveledUp)return;ox();let a=i.unlocked.length?` · ${i.unlocked.map(e=>e.name).join(`, `)} unlocked`:``;ZS(`${(qb[Bx(e)]??e).toUpperCase()} LEVEL ${i.level}${a}`,`#66ddff`,2.2)}var zx={RangerRifle:`ranger_rifle`,EclipseRifle:`eclipse_rifle`,MoonRifle:`moon_rifle`,StarGun:`star_gun`,MeteorMinigun:`meteor_minigun`,MoonShotgun:`moon_shotgun`,CraterMaker:`crater_maker`,MoonSniper:`moon_sniper`,MoonPistol:`moon_pistol`,LifelineCarbine:`lifeline_carbine`,NebulaBeam:`nebula_beam`,VoidCannon:`void_cannon`},Bx=e=>zx[e]??e,Vx=Object.fromEntries(Object.entries(zx).map(([e,t])=>[t,e]));function Hx(e,t){let n=lb.filter(e=>e.alive&&!Bs(e));n.forEach(t=>t.setHighlight(e,!0)),setTimeout(()=>n.forEach(e=>e.setHighlight(null)),t*1e3)}var Ux=new O_({recon(){Hx(16772608,4),cx($.root.position.clone().setY(1),16772608,3,30,.4),ZS(`RECON SWEEP`,`#ffee00`,1.6)},shield(){$.overshield=Math.max($.overshield??0,50),$._updateHealthHUD(),cx($.root.position.clone().setY(1),8978346,5,4,.3),ZS(`OVERSHIELD`,`#88ffaa`,1.6)},orbital(){ES(),ZS(`ORBITAL STRIKE INBOUND`,`#00ffff`,1.8)},visor(){Hx(65535,10),ZS(`SEEKER VISOR`,`#00ffff`,1.8)}},{onEarned(e){ZS(`${e.name.toUpperCase()} READY · PRESS 4`,`#ffcc44`,2),Fp.killConfirm?.(!1)}});function Wx(e,t,n=null){if(Bs(e))return;_b.sendKill(),yb?.recordKill(`player`,e);let r=Hb;if(Hb=Math.min(Ub,Hb+1),Ux.onKill(),Kx(),Hb>=Ub&&r<Ub?sg.call(`ult_ready`,1):(sg.call(`kill`,0),pg.call(Wb,`kill`)),t){let r;if(n){let e=t.x-n.x,i=t.z-n.z,a=Math.hypot(e,i);if(a>.001)r=new N(e/a,0,i/a);else{let e=Math.random()*Math.PI*2;r=new N(Math.cos(e),0,Math.sin(e))}}else r=new N,Q.getWorldDirection(r);let i=r.clone().multiplyScalar(3+Math.random()*2).add(new N(0,4,0));Fg.spawn(Z,t.clone(),i,e.team===0?3368652:13382451)}}var Gx=[];function Kx(){let e=Date.now();Gx.push(e),Gx=Gx.filter(t=>e-t<4e3);let t=Gx.length;t>=5?(sg.call(`rampage`,2),Eg.notifyMoment(`RAMPAGE!`)):t===4?(sg.call(`quad_kill`,2),Eg.notifyMoment(`Quad Kill`)):t===3?(sg.call(`triple_kill`,1),Eg.notifyMoment(`Triple Kill`)):t===2&&(sg.call(`double_kill`,1),Eg.notifyMoment(`Double Kill`),ny.progress(`double_kill`)),ny.progress(`kill`)}function qx(e,t,n){let r=document.createElement(`div`);for(r.className=`kf-entry team-${n===0?`a`:`b`}`,r.textContent=`${e}  ×  ${t}`,Db.prepend(r);Db.children.length>5;)Db.removeChild(Db.lastChild);setTimeout(()=>{r.classList.add(`fade`)},4500),setTimeout(()=>{r.parentNode&&Db.removeChild(r)},5100)}function Jx(e,t){Tb.textContent=`ALPHA   ${e}`,Eb.textContent=`${t}   BRAVO`}_b.onScoreUpdate=({teamAScore:e,teamBScore:t})=>Jx(e,t),_b.onKillFeed=({killerName:e,victimName:t,killerTeam:n})=>qx(e,t,n),_b.onMatchOver=({winner:e,teamAScore:t,teamBScore:n})=>{aS(e,t??_b.teamAScore,n??_b.teamBScore);let r=_b.getLocalPlayer()?.team,i=e===`A`?0:e===`B`?1:-1,a=_b.getLocalPlayer();Yx(r===i,a?.kills??0,a?.assists??0)};function Yx(e,t,n,{online:r=!0}={}){e?(sg.call(`match_win`,2),r&&sg.call(`points_earned`,1),pg.call(Wb,`win`)):sg.call(`match_lose`,2);{e&&ny.progress(`win`);let r=Wv.matchXp(t,n,e),i=Wv.addXP(r);i.leveledUp&&(ZS(`LEVEL ${i.level}!`,`#7eb8ff`,3),sg.speak(`Level ${i.level} reached!`,1))}}_b.onMatchReset=()=>{oS(),Jx(0,0)},_b.onChatMessage=({sender:e,text:t,team:n})=>by.receive(e,t,n),_b.onPing=({type:e,x:t,z:n,senderName:r})=>Py.receiveRemote(e,t,n,r),_b.onRankedResult=({delta:e,rating:t,tier:n})=>{let r=qv.mmr;qv.setMmr(t),qv.updateBadge(),qv.showRankChange(r,t),ZS(`RANKED ${e>=0?`+`:``}${e} · ${n} ${t}`,e>=0?`#7dffb0`:`#ff8a8a`,4)},_b.onMmrUpdate=({mmr:e})=>{if(_b.room?.name===`ranked`)return;let t=qv.mmr;qv.setMmr(e),qv.showRankChange(t,e)};var Xx=document.getElementById(`scoreboard`),Zx=document.getElementById(`sb-a`),Qx=document.getElementById(`sb-b`),$x=document.getElementById(`sb-team-a-rows`),eS=document.getElementById(`sb-team-b-rows`),tS=document.getElementById(`sb-title`);function nS(){let e=yb?.mode===`ffa`;tS.textContent=yb?yb.scoreboardTitle:`Team Deathmatch · First to 50`,document.querySelector(`.sb-team.a .sb-team-header`).textContent=e?`Players`:`Alpha Team`,document.querySelector(`.sb-team.b`).style.display=e?`none`:``;let[t,n]=yb?yb.lastScore:[_b.teamAScore,_b.teamBScore];Zx.textContent=t,Qx.textContent=n;let r=yb?yb.getPlayers():_b.getPlayers(),i=e=>e.sort((e,t)=>t.kills-e.kills).map(e=>`<div class="sb-row${e.isBot?` bot`:``}${e.alive?``:` dead`}">
       <div class="name">${rS(e.name)}<span class="role">${gp(e.role)}</span></div>
       <div class="kd k">${e.kills}</div><div class="kd d">${e.deaths}</div>
     </div>`).join(``);$x.innerHTML=i(r.filter(e=>e.team===0)),eS.innerHTML=i(r.filter(e=>e.team===1))}function rS(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}document.addEventListener(`keydown`,e=>{e.code===`Tab`&&(e.preventDefault(),nS(),Xx.classList.add(`visible`))}),document.addEventListener(`keyup`,e=>{e.code===`Tab`&&Xx.classList.remove(`visible`)});var iS=document.getElementById(`win-screen`);function aS(e,t,n,r=null,i=null){document.getElementById(`win-team`).textContent=r??(e===`A`?`Alpha Victory`:e===`B`?`Bravo Victory`:`Draw`),document.getElementById(`win-team`).className=e===`A`?`a`:e===`B`?`b`:``,document.getElementById(`win-score`).textContent=i??`${t} – ${n}`,iS.classList.add(`visible`)}function oS(){iS.classList.remove(`visible`)}var sS={fuse:1.7,radius:7,damage:160},cS=new D(.13,1),lS=new de(.135,.025,6,18),uS=new at({color:3752796,roughness:.45,metalness:.5});function dS(){if(Bb>0||$.dead)return;Bb=Vb,nx=.18,Fp.grenadeThrow();let e=new N;$.pitchObj.getWorldPosition(e),e.y-=.2;let t=new N;Q.getWorldDirection(t);let n=new z({color:16742938}),r=new x;r.add(new R(cS,uS),new R(lS,n)),r.position.copy(e),Z.add(r);let i=Qb.grab(16742938,4,4,e);jx.push({mesh:r,vel:t.multiplyScalar(17).add(new N(0,3.2,0)),age:0,maxAge:sS.fuse,bounces:!0,update(e){r.rotation.x+=e*9,r.rotation.z+=e*6;let t=Math.sin(this.age*(10+this.age*22))>0;n.color.setHex(t?16765562:16730624),i.owns()&&(i.light.position.copy(r.position),i.light.intensity=t?6:1.5)},onBounce(e){e>1.5&&Fp.grenadeBounce(Math.min(1,e/12))},onExplode(e){i.release(),n.dispose(),fS(e)}})}function fS(e){pS(e,{radius:sS.radius,damage:sS.damage,min:25})}function pS(e,{radius:t,damage:n,min:r,color:i=16751168,fire:a,cover:o=300,struck:s=null,gun:c=null}){let l=e.distanceTo($.root.position);cx(e.clone().setY(e.y+.6),i,40,t*2.4,.4);let u=e.clone().setY(e.y+.35),d=0,f=0;for(let i of[...lb]){if(!i.alive||Bs(i))continue;let a=new N(i._x,1.1,i._z),o=u.distanceTo(a);i!==s&&(o>t||ub?.trace(u,a.clone().sub(u).normalize(),o-.4))||(d++,i.takeDamage(i===s?n:Math.max(r,Math.round(n*(1-o/t))),!1)&&(f++,Wx(i,new N(i._x,0,i._z),e)))}d&&Lx(!1,f>0),d&&c&&Rx(c,d,f),ub?.explode(e,t,{color:a,damage:o}),Fp.explosion(l),l<22&&Fx(.03*(1-l/22),.45)}var mS=new j(1,16,12);function hS(e){let t=m_($.weapon),n=$.weapon.energyColor,r=Q.getWorldPosition(new N),i=Q.getWorldDirection(new N),a=$.weapon.view.muzzleWorld().sub(r).clone(),o=new z({color:16777215}),s=new z({color:n,transparent:!0,opacity:.55,depthWrite:!1}),c=new x,l=new x,u=new R(mS,s),d=new R(mS,o);d.scale.setScalar(e.size*.55),u.scale.setScalar(e.size),l.add(d,u),l.position.copy(a),c.add(l),c.position.copy(r),Z.add(c);let f=Qb.grab(n,6,6,r);cx($.weapon.view.muzzleWorld(),n,8,3,.08),jx.push({mesh:c,vel:i.multiplyScalar(e.speed).add(new N(0,e.lift,0)),gravity:e.gravity,age:0,maxAge:4,hitsEnemies:!0,size:e.size,update(){l.position.copy(a).multiplyScalar(Math.max(0,1-this.age/.22)),u.scale.setScalar(e.size*(1+.18*Math.sin(this.age*40))),f.owns()&&f.light.position.copy(c.position).add(l.position)},onExplode(r,i){f.release(),o.dispose(),s.dispose(),pS(r,{radius:e.radius,damage:e.damage,min:e.min,color:n,fire:n,cover:e.damage*1.6,struck:i,gun:t})}})}var gS=new N,_S=new N;function vS(e,t,n,r){_S.copy(t).multiplyScalar(n);let i=_S.x**2+_S.z**2;for(let t of lb){if(!t.alive||Bs(t))continue;let n=i?Math.max(0,Math.min(1,((t._x-e.x)*_S.x+(t._z-e.z)*_S.z)/i)):0;gS.copy(e).addScaledVector(_S,n);let a=t._root?.position.y??0;if(!(Math.hypot(t._x-gS.x,t._z-gS.z)>.42+r||gS.y<a-r||gS.y>a+2+r))return e.copy(gS),t}return null}var yS=new z({color:11992892,transparent:!0,opacity:.75,blending:2,depthWrite:!1}),bS=new z({color:16777215}),xS={mesh:new x,left:0,dist:0,shots:0};{let e=new f(1,1,1,10,1,!0).translate(0,.5,0).rotateX(Math.PI/2),t=new R(e,yS),n=new R(e,bS);n.scale.set(.4,.4,1),xS.mesh.add(t,n),xS.mesh.visible=!1,t.frustumCulled=n.frustumCulled=!1,Z.add(xS.mesh)}function SS(e){let t=Q.getWorldPosition(new N);xS.left=.12,xS.dist=e.point?e.point.distanceTo(t):45,!(!e.hit||xS.shots++%3)&&(cx(e.point,11992892,8,3,.15),gx(e.point,11992892))}function CS(e){xS.left-=e;let t=$.weapon?.view,n=xS.left>0&&!$.dead&&m_($.weapon)===`NebulaBeam`;if(xS.mesh.visible=n,!n)return!1;let r=t.muzzleWorld(),i=Q.getWorldPosition(new N).addScaledVector(Q.getWorldDirection(new N),xS.dist),a=.016+.004*Math.sin(performance.now()/18);return xS.mesh.position.copy(r),xS.mesh.lookAt(i),xS.mesh.scale.set(a,a,r.distanceTo(i)),!0}function wS(){if(Bb>0||$.dead)return;Bb=Vb,$.bubbleDomeActive=!0;let e=new j(1.8,16,12),t=new z({color:4495871,transparent:!0,opacity:.18,side:0,depthWrite:!1}),n=new R(e,t);$.root.add(n),n.position.y=1;let r=0;Mx.push({mesh:n,age:0,maxAge:4,update(e){r+=e,t.opacity=.12+.08*Math.sin(r*6)},onRemove(){$.root.remove(n),$.bubbleDomeActive=!1}})}function TS(){$.dead||($.ultReady=!1,Hb=0,ny.progress(`ult_used`),ES())}function ES(){let e=new qe;e.layers.enable(1),e.setFromCamera({x:0,y:0},Q);let t=e.intersectObjects(sb.hitObjects,!1),n=t.length>0?t[0].point.clone():(()=>{let e=new N;return Q.getWorldDirection(e),Q.position.clone().addScaledVector(e,20)})();n.y=0;let r=new Ne(.6,.85,32),i=new z({color:65535,side:2}),a=new R(r,i);a.rotation.x=-Math.PI/2,a.position.copy(n),a.position.y=.05,Z.add(a),setTimeout(()=>{Z.remove(a);let e=new f(.3,.3,80,12),t=new z({color:65535,transparent:!0,opacity:.85}),r=new R(e,t);r.position.copy(n),r.position.y=40,Z.add(r),cx(n.clone().setY(1),65535,20,15,.5),ub?.explode(n,8,{color:5628159,damage:600}),Fp.explosion(n.distanceTo($.root.position)),lb.forEach(e=>{e.alive&&!Bs(e)&&new N(e._x,0,e._z).distanceTo(new N(n.x,0,n.z))<=5&&e.takeDamage(500,!1)&&Wx(e,new N(e._x,0,e._z),n)}),Mx.push({mesh:r,age:0,maxAge:.5,update(e){t.opacity=.85*(1-this.age/this.maxAge)},onRemove(){Z.remove(r)}})},2e3)}function DS(){$.dead||($.ultReady=!1,Hb=0,ny.progress(`ult_used`),$.velocity.y=22,$.onGround=!1,$._groundSlamPending=!0)}function OS(){if(!$._groundSlamPending||!$.onGround)return;$._groundSlamPending=!1;let e=$.root.position.clone();cx(e.clone().setY(.5),16729088,16,12,.6);let t=new Ne(.2,.5,32),n=new z({color:16746496,side:2,transparent:!0,opacity:.9}),r=new R(t,n);r.rotation.x=-Math.PI/2,r.position.copy(e),r.position.y=.05,Z.add(r),Mx.push({mesh:r,age:0,maxAge:.55,update(e){let t=this.age/this.maxAge;r.scale.setScalar(1+t*16),n.opacity=.9*(1-t)},onRemove(){Z.remove(r)}}),lb.forEach(t=>{t.alive&&!Bs(t)&&new N(t._x,0,t._z).distanceTo(e)<=8&&t.takeDamage(200,!1)&&Wx(t,new N(t._x,0,t._z),e)}),Fx(.04,.25)}function kS(){Bb>0||$.dead||(Bb=Vb,lb.forEach(e=>{e.alive&&!Bs(e)&&(new N(e._x,0,e._z).distanceTo($.root.position)>25||(e.setHighlight(16772608),setTimeout(()=>e.setHighlight(null),3e3)))}),cx($.root.position.clone().setY(1),16772608,3,30,.4))}function AS(){if($.dead)return;$.ultReady=!1,Hb=0,ny.progress(`ult_used`);let e=lb.filter(e=>!Bs(e));e.forEach(e=>e.setHighlight(65535,!0)),setTimeout(()=>e.forEach(e=>e.setHighlight(null)),1e4),ZS(`WALLHACK ACTIVE`,`#00ffff`,3)}function jS(){if(Bb>0||$.dead)return;Bb=Vb,$.overshield=Math.max($.overshield,50),cx($.root.position.clone().setY(1),8978346,5,4,.3);let e=6,t=setInterval(()=>{e-=.1,$.overshield>0&&($.overshield=Math.max(0,$.overshield-50/60)),e<=0&&clearInterval(t)},100)}function MS(){if($.dead)return;$.ultReady=!1,Hb=0,ny.progress(`ult_used`);let e=$.moveSpeedMult;$.moveSpeedMult=e*1.35;let t=document.getElementById(`overdrive-vignette`);t&&t.classList.add(`visible`),ZS(`OVERDRIVE!`,`#ff8800`,2.5),setTimeout(()=>{$.moveSpeedMult=e,t&&t.classList.remove(`visible`)},8e3)}function NS(){$.ultReady=!1,Hb=0,ny.progress(`ult_used`)}function PS(e,t,n,r=0){lb.forEach(i=>{if(!i.alive||Bs(i))return;let a=Math.hypot(i._x-e.x,i._z-e.z);if(a>t)return;let o=Math.max(r,Math.round(n*(1-a/t)));i.takeDamage(o,!1)&&Wx(i,new N(i._x,0,i._z),e)})}function FS(e,t,n,r){let i=new Ne(.2,.45,32),a=new z({color:t,side:2,transparent:!0,opacity:.9,depthWrite:!1}),o=new R(i,a);o.rotation.x=-Math.PI/2,o.position.set(e.x,.06,e.z),Z.add(o),Mx.push({mesh:o,age:0,maxAge:r,update(){let e=this.age/this.maxAge;o.scale.setScalar(1+e*n*2.2),a.opacity=.9*(1-e)},onRemove(){Z.remove(o),i.dispose(),a.dispose()}})}function IS(e,t,n,r,i=3,a=.12){let o=new N;$.pitchObj.getWorldPosition(o),o.y-=.3;let s=new N;Q.getWorldDirection(s),s.y+=.2,s.normalize();let c=new R(new j(a,8,8),new z({color:e}));c.position.copy(o),Z.add(c),jx.push({mesh:c,vel:s.multiplyScalar(t).add(new N(0,n,0)),age:0,maxAge:i,onExplode:r})}function LS(e=40){let t=new qe;t.layers.enable(1),t.setFromCamera({x:0,y:0},Q);let n=t.intersectObjects(sb.hitObjects,!1)[0],r=t.ray.intersectPlane(new d(new N(0,1,0),0),new N),i=r?r.distanceTo(t.ray.origin):1/0,a;return a=n&&n.distance<Math.min(e,i)?n.point.clone():i<e?r:t.ray.origin.clone().addScaledVector(t.ray.direction,Math.min(e,20)),a.y=0,a}function RS(e,t){let n=document.getElementById(e);n&&(n.classList.add(`visible`),setTimeout(()=>n.classList.remove(`visible`),t))}function zS(){Bb>0||$.dead||(Bb=Vb,IS(12277247,16,4,e=>{cx(e,12277247,12,9,.45),PS(e,5,90,25);let t=new Dt(3,32),n=new z({color:12277247,transparent:!0,opacity:.35,depthWrite:!1}),r=new R(t,n);r.rotation.x=-Math.PI/2,r.position.set(e.x,.05,e.z),Z.add(r);let i=0;Mx.push({mesh:r,age:0,maxAge:3,update(t){n.opacity=.35*(1-this.age/this.maxAge)+.05*Math.sin(this.age*20),i+=t,i>=.5&&(i-=.5,PS(e,3,15,15))},onRemove(){Z.remove(r),t.dispose(),n.dispose()}})}))}function BS(){if($.dead)return;NS();let e=LS(45);FS(e,16733474,3,3.2),ZS(`FIRE STORM`,`#ff5522`,2);for(let t=0;t<8;t++)setTimeout(()=>{let t=Math.random()*Math.PI*2,n=Math.random()*6,r=new N(e.x+Math.cos(t)*n,0,e.z+Math.sin(t)*n),i=new f(.18,.18,30,8),a=new z({color:16737843,transparent:!0,opacity:.9}),o=new R(i,a);o.position.set(r.x,15,r.z),Z.add(o),cx(r.clone().setY(.8),16733474,10,7,.35),PS(r,2.5,60,60),Mx.push({mesh:o,age:0,maxAge:.3,update(){a.opacity=.9*(1-this.age/this.maxAge)},onRemove(){Z.remove(o),i.dispose(),a.dispose()}})},300+t*370)}function VS(){if(Bb>0||$.dead)return;Bb=Vb;let e=$.root.position.clone();cx(e.clone().setY(.6),16755251,12,9,.4),FS(e,16755251,6,.45),Fx?.(.03,.2),lb.forEach(t=>{if(!t.alive||Bs(t))return;let n=t._x-e.x,r=t._z-e.z,i=Math.hypot(n,r);if(i>6)return;if(t.takeDamage(70,!1)){Wx(t,new N(t._x,0,t._z),e);return}let a=3.5/(i||1);for(let e=0;e<7;e++)t._tryMove?.(n*a/7,r*a/7)})}function HS(){$.dead||(NS(),IS(16724736,13,6,e=>{FS(e,16729088,9,.5),cx(e.clone().setY(1),16764006,6,18,.5),setTimeout(()=>{cx(e.clone().setY(1),16724736,26,20,.7),cx(e.clone().setY(2),16768392,14,12,.9),vx?.(e,16724736),Fx?.(.06,.4),PS(e,9,320,40)},500)},3.5,.22),ZS(`CRATER BOMB`,`#ff4400`,1.8))}function US(){if(Bb>0||$.dead)return;Bb=Vb;let e=new N($.velocity.x,0,$.velocity.z);e.lengthSq()<.5&&(Q.getWorldDirection(e),e.y=0),e.normalize();let t=.25,n=0;cx($.root.position.clone().setY(1),6741503,5,5,.25),RS(`overdrive-vignette`,250),Mx.push({mesh:null,age:0,maxAge:.18,update(r){let i=Math.min(8-n,8/.18*r);for(let r=0;r<i;r+=t){let r=$.root.position.x+e.x*t,i=$.root.position.z+e.z*t;if($.walkableZones&&!$._inZone(r,i)){n=8;return}$.root.position.x=r,$.root.position.z=i,n+=t}}})}function WS(){$.dead||(NS(),GS())}function GS(){$.ghost=!0;let e=$.moveSpeedMult;$.moveSpeedMult=e*1.25,ZS(`GHOST MODE`,`#66ddff`,2);let t=document.getElementById(`overdrive-vignette`);t?.classList.add(`visible`),setTimeout(()=>{$.ghost=!1,$.moveSpeedMult=e,t?.classList.remove(`visible`)},6e3)}function KS(){if(Bb>0||$.dead)return;Bb=Vb,$._iframes=Math.max($._iframes,1.5);let e=$.moveSpeedMult;$.moveSpeedMult=e*1.3,cx($.root.position.clone().setY(1),11167487,6,5,.3),RS(`overdrive-vignette`,1500),setTimeout(()=>{$.moveSpeedMult=e},1500)}function qS(){if($.dead)return;let e=new N;Q.getWorldDirection(e),e.y=0,e.normalize();let t=$.root.position,n=null,r=-1/0;for(let i of lb){if(!i.alive||Bs(i))continue;let a=i._x-t.x,o=i._z-t.z,s=Math.hypot(a,o);if(s>20||s<.5)continue;let c=(a*e.x+o*e.z)/s;if(c<.8)continue;let l=c*2-s/20;l>r&&(r=l,n=i)}if(!n){ZS(`NO TARGET`,`#aa66ff`,1);return}NS();let i=n._x-t.x,a=n._z-t.z,o=Math.hypot(i,a),s=i/o,c=a/o,l=t.clone().setY(1),u=n._x+s*1.4,d=n._z+c*1.4;$.walkableZones&&!$._inZone(u,d)&&(u=n._x-s*1.2,d=n._z-c*1.2),(!$.walkableZones||$._inZone(u,d))&&(t.x=u,t.z=d),$.root.rotation.y=Math.atan2(-(n._x-t.x),-(n._z-t.z)),cx(l,11167487,8,6,.3),cx(t.clone().setY(1),11167487,12,7,.4),$._iframes=Math.max($._iframes,.5),n.takeDamage(150,!1)&&Wx(n,new N(n._x,0,n._z),l),ZS(`SHADOW STRIKE`,`#aa66ff`,1.5)}function JS(){if(Bb>0||$.dead)return;Bb=Vb;let e=new N;$.pitchObj.getWorldPosition(e),e.y-=.3;let t=new N;Q.getWorldDirection(t),t.y+=.2,t.normalize(),Fp.grenadeThrow();let n=new z({color:5635976}),r=new x;r.add(new R(cS,uS),new R(lS,n)),r.position.copy(e),Z.add(r);let i=Qb.grab(5635976,5,5,e);jx.push({mesh:r,vel:t.clone().multiplyScalar(12).add(new N(0,4,0)),age:0,maxAge:3,update(e){r.rotation.x+=e*8,i.owns()&&i.light.position.copy(r.position)},onExplode(e){i.release(),n.dispose(),cx(e,5635976,8,6,.5),$.hp=Math.min($.maxHp,$.hp+40),$._updateHealthHUD()}})}function YS(){$.dead||($.ultReady=!1,Hb=0,ny.progress(`ult_used`),$.hp=$.maxHp,$._iframes=2,$._updateHealthHUD(),cx($.root.position.clone().setY(1),5635976,12,8,.8),ZS(`MASS HEAL!`,`#55ff88`,2.5))}var XS=document.getElementById(`announcer-text`);function ZS(e,t=`#ffffff`,n=2.5){XS&&(XS.textContent=e,XS.style.color=t,XS.style.opacity=`1`,clearTimeout(XS._hideTimer),XS._hideTimer=setTimeout(()=>{XS.style.opacity=`0`},n*1e3))}function QS(e,t=null){Wb=e,setTimeout(()=>pg.call(e,`spawn`),600),Kb=`primary`;let n=mp[e]??mp.rifleman;$.maxHp=n.hp,$.hp=n.hp,$.moveSpeedMult=n.speedMult;let r=t??n.weapon;Gb=r,$.weapon?.dispose?.(),$.weapon=Xb(r,Q,$.pitchObj,$.root,cb),nx=.18,Vb=n.abilityCooldown,Ub=n.ultKillsNeeded,Hb=0,Bb=0,jb&&(jb.textContent=n.abilityName.toUpperCase()),Nb&&(Nb.textContent=n.ultName.toUpperCase()),Ob&&(Ob.textContent=qb[r]??`Ranger Rifle`);let i={rifleman:dS,sniper:kS,cqb:jS,tank:wS,healer:JS,assault:zS,demolisher:VS,scout:US,blade:KS},a={rifleman:TS,sniper:AS,cqb:MS,tank:DS,healer:YS,assault:BS,demolisher:HS,scout:WS,blade:qS};$.onAbility=()=>{$.dead||(Bb>0?Fp.dryFire():(i[e]?.(),pg.call(e,`ability`)))},$.onUltimate=()=>{a[e]?.(),pg.call(e,`ult`)},iC(),eC=0,$._updateHealthHUD(),kb&&(kb.style.display=Yb(r)?`block`:`none`)}var $S=null,eC=0,tC=document.getElementById(`slot-x`),nC=document.getElementById(`abil-x-bar`),rC={trait_dash:US,trait_adrenaline:jS,trait_frag:dS,trait_shockwave:VS,trait_phase:KS,trait_ghost:GS};function iC(){let e=X.trait();e!==$S&&($S=e,eC=e?.cooldown??0,tC.hidden=!e,e&&(document.getElementById(`abil-x-name`).textContent=e.name.toUpperCase()))}function aC(){if(!$S||$.dead)return;if(eC>0){Fp.dryFire();return}let e=Bb;Bb=0,rC[$S.id](),Bb=e,eC=$S.cooldown}function oC(e,t){Kb!==t&&(Kb=t,$.weapon?.dispose?.(),$.weapon=Xb(e,Q,$.pitchObj,$.root,cb),nx=.18,Ob&&(Ob.textContent=qb[e]??e),kb&&(kb.style.display=Yb(e)?`block`:`none`))}var sC=document.getElementById(`role-select`),cC=document.getElementById(`rs-name`),lC=document.getElementById(`rs-status`),uC=document.getElementById(`rs-join`),dC=`rifleman`,fC=`space_station`,pC=`tdm`,mC=null,hC={ranger_rifle:`Steady all-rounder for any range`,moon_rifle:`Slower, heavier shots`,moon_sniper:`One headshot ends it`,eclipse_rifle:`Alien plasma at high speed`,star_gun:`Sprays fast up close`,moon_pistol:`Two clean hits with a quick hand`,meteor_minigun:`Spins up, then never lets go`,moon_shotgun:`Owns every doorway`,crater_maker:`Lobs shells that burst on landing`,lifeline_carbine:`Steady three-round bursts`,nebula_beam:`One steady beam, no kick`,void_cannon:`Hold to charge, let go to fire`},gC=new Zm({renderer:ib,postfx:ab,environment:Z.environment,area:document.getElementById(`rs-stage`),makeGun:(e,t)=>{let n=Xb(e,t,new Ft,new Ft,[]);return n.view?.model.setAttachments(f_.equipped(m_(n))),n},reducedMotion:()=>Px||matchMedia(`(prefers-reduced-motion: reduce)`).matches}),_C=(e,t,...n)=>{let r=document.createElement(e);return r.className=t,r.append(...n),r};function vC({damage:e,rpm:t,mag:n}){let r=_C(`div`,`gun-stats`);for(let[i,a]of[[`Damage`,Math.sqrt(e/280)],[`Speed`,t/900],[`Ammo`,Math.sqrt(n/120)]]){let e=_C(`i`,``);e.style.setProperty(`--v`,`${Math.round(Math.min(1,Math.max(.06,a))*100)}%`),r.append(_C(`span`,``,i),e)}return r}var yC=new Map,bC=(e,t=X.skin(e))=>{let n=t?.id??e;return yC.has(n)||yC.set(n,gC.picture(e,t)),yC.get(n)},xC=document.getElementById(`rs-unlock`),SC=null;function CC(){let e=mC,t=!X.ownsGun(e);xC.hidden=!t,t&&(xC.textContent=SC===e?`Click again to spend ${X.lockedText(`gun_${e}`)}`:`Unlock for ${X.lockedText(`gun_${e}`)}`)}xC.addEventListener(`click`,async e=>{e.stopPropagation();let t=mC;if(!Qp.isConnected){lC.textContent=`Sign in with your wallet first (top right).`;return}if(SC!==t){SC=t,CC();return}SC=null,xC.disabled=!0;let n=await X.buy(`gun_${t}`,qb[t]);xC.disabled=!1,lC.textContent=n.text,CC()});function wC(e,t){let n=hp.find(t=>t.role===e)??hp[0];dC=n.role,document.querySelectorAll(`.rs-role`).forEach(e=>{e.classList.toggle(`selected`,e.dataset.role===n.role),e.setAttribute(`aria-pressed`,e.dataset.role===n.role)}),sC.style.setProperty(`--accent`,`#${n.color.toString(16).padStart(6,`0`)}`),gC?.showClass(n);let r=document.getElementById(`rs-weapon-variants`),i=e=>{mC=e,r.querySelectorAll(`.rs-variant`).forEach(t=>{t.classList.toggle(`selected`,t.dataset.wkey===e),t.setAttribute(`aria-pressed`,t.dataset.wkey===e)}),document.getElementById(`rs-gun-name`).textContent=qb[e],document.getElementById(`rs-gun-line`).textContent=hC[e]??``,gC?.showGun(e),SC!==e&&(SC=null),lC.textContent=``,CC()};r.replaceChildren(...n.guns.map(e=>{let t=!X.ownsGun(e),n=_C(`button`,`rs-variant`+(t?` locked`:``),bC(e),...t?[_C(`div`,`gun-lock`,X.lockedText(`gun_${e}`))]:[],_C(`div`,`gun-row`,_C(`span`,`gun-name`,qb[e]),vC(Jb[e].info)));return n.dataset.wkey=e,n.addEventListener(`click`,t=>{t.stopPropagation(),i(e)}),n})),i(n.guns.includes(t)?t:n.guns[0])}X.onChange(()=>{if(!gC)return;let e=lC.textContent;for(let e of hp.flatMap(e=>e.guns))(yC.has(e)||e===mC)&&gC.setSkin(e,X.skin(e));wC(dC,mC),lC.textContent=e}),document.getElementById(`rs-roles`).replaceChildren(...hp.map(e=>{let t=mp[e.role],n=_C(`button`,`rs-role`,_C(`div`,`role-name`,e.name),_C(`div`,`role-desc`,e.desc),_C(`div`,`role-facts`,_C(`span`,``,`${t.hp} health`),_C(`span`,``,t.abilityName)));return n.dataset.role=e.role,n.style.setProperty(`--c`,`#${e.color.toString(16).padStart(6,`0`)}`),n.addEventListener(`click`,t=>{t.stopPropagation(),wC(e.role)}),n}));for(let[e,t]of[[`space_station`,rh],[`moon_city`,ih]]){let n=document.createElement(`img`);n.src=t,n.alt=``,document.querySelector(`.rs-map[data-map="${e}"]`).prepend(n)}wC(dC),document.getElementById(`rs-settings-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),rb.open(`graphics`)}),document.getElementById(`rs-loadout-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),j_.open(Vx[mC])});var TC=e=>Y_({role:e,gun:mC,names:qb,picture:(e,t)=>{let n=bC(e,t),r=document.createElement(`canvas`);return r.width=n.width,r.height=n.height,r.getContext(`2d`).drawImage(n,0,0),r}});j_.onShop=()=>TC(`traits`),document.getElementById(`rs-shop-btn`)?.addEventListener(`click`,e=>{e.stopPropagation(),TC(dC)});var EC=null;document.querySelectorAll(`.rs-mode`).forEach(e=>{e.addEventListener(`click`,t=>{if(t.stopPropagation(),e.classList.contains(`locked`)){lC.textContent=`Ranked needs online play, which is coming with multiplayer servers.`;return}document.querySelectorAll(`.rs-mode`).forEach(e=>e.classList.remove(`selected`)),e.classList.add(`selected`),pC=e.dataset.mode,lC.textContent=pC===`ranked`&&!Qp.isConnected?`Ranked is rated by wallet: sign in with your wallet first (top right).`:``;let n=document.getElementById(`rs-sub`);n&&(n.textContent=pC===`ffa`?`Free-for-All`:pC===`ranked`?`5v5 Team Deathmatch · Ranked`:`5v5 ${ev[pC].name}`)})}),document.querySelectorAll(`.rs-map`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation(),document.querySelectorAll(`.rs-map`).forEach(e=>e.classList.remove(`selected`)),e.classList.add(`selected`),fC=e.dataset.map})});var DC=!1;uC.addEventListener(`click`,async e=>{if(e.stopPropagation(),!X.ownsGun(mC)){lC.textContent=`${qb[mC]} is locked. Unlock it or pick another gun.`;return}let t=cC.value.trim()||`Ranger`;lC.textContent=`Connecting…`,uC.disabled=!0;let n=pC===`ranked`,r;if(n){lC.textContent=Qp.isConnected?`Could not start Ranked: the Fox Points server did not answer. Try again.`:`Ranked is rated by wallet: sign in with your wallet first (top right).`,uC.disabled=!1;return}sb=new(fC===`moon_city`?Co:xo)(Z),sb.id=fC,cb.push(...sb.hitObjects),sb.nav=new fh(sb),ub=new Bh({scene:Z,map:sb,onCoverChanged:e=>{sb.nav.rebuild(),e&&Fp.coverBreak(e.distanceTo($.root.position))}});let i=[`rifleman`,`tank`,`rifleman`,`healer`],a=[vp(dC),yp()];lb=sb.dummyPositions.map(([e,t],n)=>{let r=pC===`ffa`?i[n%i.length]:a[n%2][n>>1]??`rifleman`,o=pC===`ffa`?10+n:n%2,s=new as(Z,e,t,r,cb);return s.team=o,s.applyTeamColor(o===0?0:1),s.getObjective=()=>yb?.objectiveFor(s)??null,s.getMeshes().forEach(e=>cb.push(e)),s.nav=sb.nav,s.spawnPositions=sb.dummyPositions,s.losBlockers=sb.hitObjects,s.gravity=sb.moonGravity??26,s.onFire=(e,t,n,r,i)=>{i===$&&Fp.incomingShot(),Cx(e,t,n,r,i===$?null:i,s)},s.onAbility=(e,t)=>{cx(t,{tank:65416,healer:5635976,cqb:16737792,sniper:16772608,rifleman:16746496}[e]??16777215,8,5,.5)},s.getCandidates=()=>{let e=vb(),t=[],n=$.ghost&&Math.hypot($.root.position.x-s._x,$.root.position.z-s._z)>3;e!==s.team&&!n&&t.push($);for(let e of lb)e!==s&&(pC===`ffa`||e.team!==s.team)&&!e.netDriven&&t.push(e);return t},s}),db=(sb.healthPackPositions??[]).map(([e,t])=>new ds(Z,e,t));let o=e=>{$.spawnPoint=sb.spawnPoint.clone(),e===1&&($.spawnPoint.z=-$.spawnPoint.z),$.spawnYaw=$.spawnPoint.z<0?Math.PI:0,$.root.position.copy($.spawnPoint),$.root.rotation.y=$.spawnYaw};o(0),$.walkableZones=sb.walkableZones,$.nav=sb.nav,$.moonGravity=sb.moonGravity??null,QS(dC,mC),Ux.reset();let s=pC===`tdm`||n?await _b.joinMatch(dC,t,{ranked:n,ticket:r,party:EC??void 0}):null,c=!s&&n?` — Ranked unavailable (${_b.lastError||`server unreachable`}), unrated practice`:``;!s&&n&&(pC=`tdm`),s||AC(t),$.regen=!s,Fp.preload(),ub.canBreak=!s,vb()!==0&&o(vb());let l=_b.getLocalPlayer()?.role,u=``;bb.includes(dC)&&l&&l!==dC&&(u=` (${gp(dC)} slots full — playing ${gp(l)})`,dC=l,QS(dC)),qh.start(),Sv.init(),ob||(ob=!0,Eg.init(ib.domElement));let d=_b.getLocalPlayer()?.team??0;by.init(e=>_b.sendChat(e),d),Py.init(Z,Q,cb,(e,t,n)=>_b.sendPing(e,t,n)),Ly.start(s?.id??`offline`),ny.progress(`match_start`),setTimeout(()=>sg.call(`match_start`,1),1e3),lC.textContent=s?`Joined as ${gp(dC)} · Team ${(_b.getLocalPlayer()?.team??0)===0?`Alpha`:`Bravo`}${u}`:`Offline vs bots · ${ev[pC].name}${c}`,setTimeout(()=>{sC.classList.add(`hidden`),fb.classList.remove(`hidden`),gC?.dispose(),gC=null,DC||(DC=!0,requestAnimationFrame(JC))},800)});var OC=[[-3,3],[3,3],[-5,0],[5,0],[0,3]];function kC(){if(pC===`ffa`)return;let e=sb.spawnPoint;for(let[t,n]of[[0,4],[1,5]]){let r=lb.filter(e=>e.team===t);r.slice(n).forEach(Ex),r.slice(0,n).forEach((n,r)=>{let[i,a]=OC[r],o=e.z-Math.sign(e.z)*a;n._respawnAt(e.x+i,t===0?o:-o)})}}function AC(e){yb?.dispose(),kC();let t=ev[pC]??ev.tdm,n=document.getElementById(`score-div`);n&&(n.textContent=pC===`payload`?`PAYLOAD`:`${t.short} · ${t.goal}`),yb=new vv({mode:pC,scene:Z,map:sb,player:$,dummies:lb,name:e,role:dC,ui:{onScore:([e,t])=>{Tb.textContent=e,Eb.textContent=t},onKillFeed:(e,t,n)=>qx(e,t,n),announce:(e,t)=>ZS(e,t,2.2),onOver:({winner:e,title:t,scoreText:n,won:r,kills:i})=>{aS(e,0,0,t,n),Yx(r,i,0,{online:!1})},onReset:()=>{oS(),ub?.reset(),$.dead||($.hp=$.maxHp,$._updateHealthHUD()),$.root.position.copy($.spawnPoint),$.root.rotation.y=$.spawnYaw??0,Hb=0}}})}qv.updateBadge(),ly.init(),rb.init(jC);function jC(e){$.mouseSensitivity=e.mouseSensitivity,$.invertY=e.invertY,Nx=Math.max(60,Math.min(120,e.fov)),ab.setPixelRatio(Math.min(window.devicePixelRatio,1.5)*Math.max(.5,Math.min(2,e.renderScale))),ib.setSize(window.innerWidth,window.innerHeight),ab.setSize(window.innerWidth,window.innerHeight);let t=e.masterVolume;qh.setVolume(e.musicVolume*t),Fp.setVolume(e.sfxVolume*t),sg.setVolume(e.announcerVolume*t),pg.setVolume(e.announcerVolume*t),sg.setSubtitles(e.subtitles),Qg.setReducedMotion(e.reducedMotion),Px=e.reducedMotion,Ug.setStreamerMode(e.streamerMode)}Mv.init(()=>cC.focus()),cC.focus();var MC=document.getElementById(`rs-wallet-btn`),NC=document.getElementById(`rs-wallet-status`),PC=document.getElementById(`rs-wallet-list`),FC=document.getElementById(`rs-wallet-drop`),IC=e=>`${e.slice(0,4)}…${e.slice(-4)}`;function LC(e,t=[]){if(NC){NC.textContent=e;for(let[e,n]of t){let t=document.createElement(`button`);t.className=`rs-wallet-link`,t.textContent=e,t.addEventListener(`click`,e=>{e.stopPropagation(),n()}),NC.append(` · `,t)}}}function RC(e){PC?.replaceChildren(),MC.textContent=IC(e),MC.disabled=!1,FC.hidden=!0;let t=[[`Use another wallet`,UC],[`Sign out`,WC]];LC(`Signed in · earning Fox Points`,t),X.refresh(),$_(e).then(n=>{n&&Qp.publicKey===e&&(LC(`Signed in · Moon Ranger holder`,t),X.setHolder(e))})}function zC(e=``){FC.hidden=!1,PC?.replaceChildren(),MC.textContent=`Connect Wallet (W)`,MC.disabled=!1,LC(e),X.refresh()}async function BC(e){PC?.replaceChildren(),MC.disabled=!0,MC.textContent=`Check ${e.name}…`,LC(`Approve the sign-in message in your wallet. It is not a transaction.`);try{RC(await Qp.connect(e))}catch(e){zC(e?.message||`Sign-in cancelled.`)}}function VC(e){PC.replaceChildren(),LC(`Choose your wallet`);for(let t of e){let e=document.createElement(`button`);if(e.className=`rs-wallet-choice`,typeof t.icon==`string`&&/^(data:image\/|https:)/.test(t.icon)){let n=document.createElement(`img`);n.src=t.icon,n.alt=``,e.append(n)}e.append(document.createTextNode(t.name)),e.addEventListener(`click`,e=>{e.stopPropagation(),BC(t)}),PC.append(e)}}function HC(){let e=Qp.discover();if(!e.length){zC(`No Solana wallet found. Install a wallet extension such as Solflare or Backpack, then reload.`);return}let t=e.find(e=>e.name===Qp.rememberedPick);if(t)return BC(t);if(e.length===1)return BC(e[0]);VC(e)}async function UC(){Qp.forgetPick(),await Qp.disconnect(),zC();let e=Qp.discover();e.length?VC(e):HC()}async function WC(){await Qp.disconnect(),zC(`Signed out of the game and solquicks.com.`)}MC&&(MC.addEventListener(`click`,e=>{e.stopPropagation(),Qp.isConnected?FC.hidden=!FC.hidden:HC()}),Qp.isConnected&&RC(Qp.publicKey),document.addEventListener(`keydown`,e=>{e.code!==`KeyW`||DC||MC.disabled||Z_()||document.activeElement?.tagName!==`INPUT`&&MC.click()})),document.addEventListener(`keydown`,e=>{if(DC){if(e.code===`Tab`){if(e.preventDefault(),sm()){om(),document.body.requestPointerLock();return}if(Z_()){X_(),document.body.requestPointerLock();return}if(rb.isOpen){rb.close();return}document.exitPointerLock(),am(Gb,e=>{Kb===`primary`&&$.weapon?.view?.model.applySkin(e)},()=>{document.body.requestPointerLock()})}else if(e.code===`KeyM`){if(Z_()){X_(),document.body.requestPointerLock();return}sm()&&om(),Y_({role:Wb,gun:Gb,names:qb,onClose(){Kb===`primary`&&$.weapon?.view?.model.applySkin(X.skin(Gb)),iC(),document.body.requestPointerLock()}})}else if(e.code===`KeyP`){if(rb.isOpen){rb.close();return}document.exitPointerLock(),rb.open(`graphics`,()=>{DC&&sC.classList.contains(`hidden`)&&document.body.requestPointerLock()})}else e.code===`KeyX`&&!e.repeat?aC():e.code===`Digit1`?Kb!==`primary`&&oC(Gb,`primary`):e.code===`Digit2`?Kb!==`pistol`&&oC(`moon_pistol`,`pistol`):e.code===`Digit4`?$.dead||Ux.use():e.code===`Digit3`&&Kb!==`knife`&&oC(`space_knife`,`knife`)}}),window.addEventListener(`resize`,()=>{Q.aspect=window.innerWidth/window.innerHeight,Q.updateProjectionMatrix(),ib.setSize(window.innerWidth,window.innerHeight),ab.setSize(window.innerWidth,window.innerHeight)});var GC=new Me,KC=new qe;KC.layers.enable(1);var qC=new N;function JC(){requestAnimationFrame(JC);let e=Math.min(GC.getDelta(),.05);if(sb){let e=$.root.position.x,t=$.root.position.z,{zeroGZone:n}=sb;$.inZeroG=e>n.xMin&&e<n.xMax&&t>n.zMin&&t<n.zMax}if($.update(e),sx(e),sb?.update(e),Sv.update(e,$.root.position,sb?.id,sb?.calloutZones),_b.room&&(Dx(),!$.dead)){let e=$.root.position;_b.sendMove(e.x,e.y,e.z,$.root.rotation.y,$.isCrouching)}lb.forEach(t=>t.update(e)),yb?.update(e),Fg.update(e,Z),ub?.update(e),Py.update(e),db.forEach(t=>{t.update(e),t.tryPickup($)&&(ZS(`+50 HEALTH`,`#00ff66`,1.5),Fp.healthPickup())}),OS();for(let t=jx.length-1;t>=0;t--){let n=jx[t];n.age+=e,n.vel.y-=(n.gravity??18)*e;let r=n.vel.length()*e,i=!1;if(sb&&r>0){KC.set(n.mesh.position,qC.copy(n.vel).normalize()),KC.far=r+.12;let e=KC.intersectObjects(sb.hitObjects,!1)[0];if(e&&n.bounces){let t=e.face.normal;n.onBounce?.(Math.abs(n.vel.dot(t))),n.mesh.position.copy(e.point).addScaledVector(t,.14),n.vel.addScaledVector(t,-1.45*n.vel.dot(t)).multiplyScalar(.72),i=!0}else e&&(n.mesh.position.copy(e.point).addScaledVector(qC,-.15),i=!0)}let a=n.hitsEnemies?vS(n.mesh.position,n.vel,i?0:e,n.size):null;a&&(n.struck=a,i=!0),i||n.mesh.position.addScaledVector(n.vel,e),n.bounces&&n.mesh.position.y<.14&&(n.mesh.position.y=.14,n.vel.y<0&&(n.onBounce?.(-n.vel.y),n.vel.set(n.vel.x*.65,-n.vel.y*.4,n.vel.z*.65))),n.update?.(e),(n.age>=n.maxAge||!n.bounces&&(i||n.mesh.position.y<=.1))&&(n.mesh.position.y=Math.max(.1,n.mesh.position.y),n.onExplode(n.mesh.position.clone(),n.struck),Z.remove(n.mesh),jx.splice(t,1))}for(let t=Mx.length-1;t>=0;t--){let n=Mx[t];n.age+=e,n.update?.(e),n.age>=n.maxAge&&(n.onRemove?.(),Mx.splice(t,1))}for(let t=Zb.length-1;t>=0;t--){let n=Zb[t];n.age+=e,n.handle.owns()&&(n.handle.light.intensity=n.intensity*Math.max(0,1-n.age/n.duration)),n.age>=n.duration&&(n.handle.release(),Zb.splice(t,1))}Bb>0&&(Bb=Math.max(0,Bb-e)),eC>0&&(eC=Math.max(0,eC-e)),$.ultReady=Hb>=Ub;let t=gb.adsProgress,n=Nx*(1+(($.weapon?.adsZoom??1)-1)*t);Math.abs(Q.fov-n)>.001&&(Q.fov=n,Q.updateProjectionMatrix());let r=t>.85&&m_($.weapon)===`MoonSniper`;zb&&zb.classList.toggle(`hidden`,!r),wb.style.visibility=r?`hidden`:`visible`;let i=Math.tan(gb.spreadDeg*Math.PI/360)/Math.tan(Q.fov*Math.PI/360)*window.innerHeight/2;wb.style.setProperty(`--gap`,`${Math.max(2,Math.min(80,i)).toFixed(1)}px`),wb.classList.toggle(`ads`,t>.6);let a=$.weapon;if(xb.textContent=a?.reloading?`RELOADING`:`${a?.ammo??`--`} / ${a?.magSize??`--`}`,xb.classList.toggle(`low`,(a?.ammo??99)<=8&&!a?.reloading),Sb.style.transform=`scaleX(${a?.reloadProgress??0})`,Rb){let e=Math.min(1,$.overshield/50);Rb.style.transform=`scaleX(${e})`,Rb.parentElement.style.opacity=e>0?`1`:`0`}if(Ab&&kb.style.display!==`none`){let e=a?.spinProgress??a?.charge??0,t=a?.charge!==void 0;Ab.style.transform=`scaleX(${e})`,Ab.style.background=t?e>=1?`#4df3ff`:`#ff4fd8`:e>=1?`#ff8800`:`#ffcc44`}if(Ix>0&&(Ix-=e,Ix<=0&&(Cb.className=``,Ix=0)),pb){let e=$._damageTimer>0;pb.classList.toggle(`visible`,e)}if(mb&&sb?.calloutZones){let e=$.root.position,t=``;for(let n of sb.calloutZones)if(e.x>=n.xMin&&e.x<=n.xMax&&e.z>=n.zMin&&e.z<=n.zMax){t=n.name;break}mb.textContent=t,mb.classList.toggle(`visible`,t!==``)}if(hb){let e=yb?yb.timeLeft:_b.timeLeft;if(e==null)hb.textContent=`--:--`;else{let t=Math.max(0,Math.round(e)),n=Math.floor(t/60),r=t%60;hb.textContent=`${n}:${String(r).padStart(2,`0`)}`}}let o=Math.hypot($.velocity.x,$.velocity.z),s=$.onGround?o>1?7:2:14;if(wb.style.setProperty(`--gap`,s+`px`),Mb){let e=Bb<=0?1:1-Bb/Vb;Mb.style.transform=`scaleX(${e})`,Ib?.classList.toggle(`ready`,e>=1)}if($S){let e=1-eC/$S.cooldown;nC.style.transform=`scaleX(${e})`,tC.classList.toggle(`ready`,e>=1)}if(Pb){let e=Math.min(1,Hb/Ub);Pb.style.transform=`scaleX(${e})`,Lb?.classList.toggle(`ready`,$.ultReady),Fb&&(Fb.style.opacity=$.ultReady?`1`:`0`)}Qg.update(e),Qg.apply(Q),ab.render(e),Qg.restore(Q)}